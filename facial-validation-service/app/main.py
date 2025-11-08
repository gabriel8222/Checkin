"""
API FastAPI para Validação Facial
Módulo de Reconhecimento Facial - CheckIn Express
"""
from fastapi import FastAPI, File, UploadFile, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import logging
import time
from datetime import datetime

from app.config import settings
from app.models.responses import (
    FaceValidationResponse,
    HealthCheckResponse,
    ErrorResponse,
    MetricsResponse
)
from app.core.face_engine import get_face_engine, FaceEngine
from app.core.utils import (
    setup_logging,
    validate_image_size,
    validate_image_format,
    format_error_response,
    metrics_collector
)

# Configurar logging
setup_logging()
logger = logging.getLogger(__name__)

# Tempo de início do serviço
service_start_time = time.time()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Gerencia o ciclo de vida da aplicação"""
    # Startup
    logger.info("="* 60)
    logger.info(f"Starting {settings.SERVICE_NAME} v{settings.VERSION}")
    logger.info(f"Environment: {settings.ENVIRONMENT}")
    logger.info(f"Debug mode: {settings.DEBUG}")
    logger.info("="* 60)
    
    # Inicializar motor facial
    try:
        engine = get_face_engine()
        logger.info("✅ Face engine initialized successfully")
    except Exception as e:
        logger.error(f"❌ Failed to initialize face engine: {str(e)}")
        raise
    
    yield
    
    # Shutdown
    logger.info("Shutting down service...")
    logger.info("="* 60)


# Criar aplicação FastAPI
app = FastAPI(
    title=settings.SERVICE_NAME,
    description=settings.DESCRIPTION,
    version=settings.VERSION,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json"
)

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS_LIST,
    allow_credentials=settings.CORS_CREDENTIALS,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================
# ENDPOINTS
# ============================================

@app.get(
    "/",
    tags=["Root"],
    summary="Root endpoint"
)
async def root():
    """Endpoint raiz"""
    return {
        "service": settings.SERVICE_NAME,
        "version": settings.VERSION,
        "status": "running",
        "docs": "/docs",
        "health": "/health"
    }


@app.get(
    "/health",
    response_model=HealthCheckResponse,
    tags=["Health"],
    summary="Health check"
)
async def health_check(engine: FaceEngine = Depends(get_face_engine)):
    """
    Verifica o status de saúde do serviço
    """
    uptime = time.time() - service_start_time
    
    return HealthCheckResponse(
        status="healthy" if engine.is_model_loaded() else "unhealthy",
        service=settings.SERVICE_NAME,
        version=settings.VERSION,
        uptime_seconds=round(uptime, 2),
        model_loaded=engine.is_model_loaded(),
        timestamp=datetime.utcnow()
    )


@app.post(
    "/validate_face",
    response_model=FaceValidationResponse,
    tags=["Validation"],
    summary="Validate two facial images",
    responses={
        200: {"description": "Validation successful"},
        400: {"model": ErrorResponse, "description": "Invalid input"},
        500: {"model": ErrorResponse, "description": "Internal server error"}
    }
)
async def validate_face(
    image1: UploadFile = File(..., description="Reference image (from registration)"),
    image2: UploadFile = File(..., description="Captured image (from totem/web)"),
    engine: FaceEngine = Depends(get_face_engine)
):
    """
    Valida duas imagens faciais e retorna a similaridade
    
    **Fluxo:**
    1. Recebe duas imagens (cadastro e captura)
    2. Detecta faces em ambas as imagens
    3. Extrai embeddings faciais
    4. Calcula similaridade cosine
    5. Retorna status (match/no_match) e score
    
    **Parâmetros:**
    - **image1**: Imagem de referência do cadastro (JPG/PNG)
    - **image2**: Imagem capturada no totem/web (JPG/PNG)
    
    **Retorno:**
    - **status**: "match" | "no_match" | "error"
    - **similarity**: Score de 0.0 a 1.0
    - **message**: Mensagem descritiva
    - **threshold**: Threshold usado
    - **processing_time_ms**: Tempo de processamento
    """
    start_time = time.time()
    
    try:
        # Validar formato dos arquivos
        if not validate_image_format(image1.filename):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=format_error_response(
                    "InvalidFormat",
                    f"Image1 format not supported. Allowed: {settings.ALLOWED_EXTENSIONS_LIST}",
                    {"filename": image1.filename}
                )
            )
        
        if not validate_image_format(image2.filename):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=format_error_response(
                    "InvalidFormat",
                    f"Image2 format not supported. Allowed: {settings.ALLOWED_EXTENSIONS_LIST}",
                    {"filename": image2.filename}
                )
            )
        
        # Ler conteúdo das imagens
        image1_bytes = await image1.read()
        image2_bytes = await image2.read()
        
        # Validar tamanho
        if not validate_image_size(len(image1_bytes)):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=format_error_response(
                    "FileTooLarge",
                    f"Image1 exceeds maximum size of {settings.MAX_IMAGE_SIZE_MB}MB",
                    {"size_bytes": len(image1_bytes)}
                )
            )
        
        if not validate_image_size(len(image2_bytes)):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=format_error_response(
                    "FileTooLarge",
                    f"Image2 exceeds maximum size of {settings.MAX_IMAGE_SIZE_MB}MB",
                    {"size_bytes": len(image2_bytes)}
                )
            )
        
        # Validar faces
        logger.info(f"Validating faces: {image1.filename} vs {image2.filename}")
        validation_status, similarity, message, details = engine.validate_faces(
            image1_bytes,
            image2_bytes
        )
        
        # Calcular tempo de processamento
        processing_time = (time.time() - start_time) * 1000  # ms
        
        # Registrar métricas
        metrics_collector.record_validation(validation_status, processing_time)
        
        # Criar resposta
        response = FaceValidationResponse(
            status=validation_status,
            similarity=round(similarity, 3),
            message=message,
            threshold=settings.SIMILARITY_THRESHOLD,
            processing_time_ms=round(processing_time, 2),
            timestamp=datetime.utcnow()
        )
        
        logger.info(
            f"Validation completed: {validation_status} "
            f"(similarity: {similarity:.3f}, time: {processing_time:.2f}ms)"
        )
        
        return response
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in face validation: {str(e)}", exc_info=True)
        processing_time = (time.time() - start_time) * 1000
        metrics_collector.record_validation("error", processing_time)
        
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=format_error_response(
                "InternalError",
                "An error occurred during face validation",
                {"error": str(e)}
            )
        )


@app.get(
    "/metrics",
    response_model=MetricsResponse,
    tags=["Monitoring"],
    summary="Get service metrics"
)
async def get_metrics():
    """
    Retorna métricas do serviço
    """
    metrics = metrics_collector.get_metrics()
    return MetricsResponse(**metrics)


@app.post(
    "/metrics/reset",
    tags=["Monitoring"],
    summary="Reset metrics"
)
async def reset_metrics():
    """
    Reseta as métricas coletadas
    """
    metrics_collector.reset()
    return {"message": "Metrics reset successfully"}


# ============================================
# EXCEPTION HANDLERS
# ============================================

@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    """Handler para HTTPException"""
    return JSONResponse(
        status_code=exc.status_code,
        content=exc.detail if isinstance(exc.detail, dict) else {
            "error": "HTTPError",
            "message": str(exc.detail),
            "timestamp": datetime.utcnow().isoformat()
        }
    )


@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    """Handler para exceções gerais"""
    logger.error(f"Unhandled exception: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content=format_error_response(
            "InternalError",
            "An unexpected error occurred",
            {"error": str(exc)}
        )
    )


# ============================================
# MAIN
# ============================================

if __name__ == "__main__":
    import uvicorn
    
    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.RELOAD,
        log_level=settings.LOG_LEVEL.lower()
    )

