"""
Modelos Pydantic para respostas da API
"""
from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import datetime


class FaceValidationResponse(BaseModel):
    """Resposta da validação facial"""
    status: Literal["match", "no_match", "error"] = Field(
        ..., 
        description="Status da validação: match (corresponde), no_match (não corresponde) ou error (erro)"
    )
    similarity: float = Field(
        ..., 
        ge=0.0, 
        le=1.0, 
        description="Pontuação de similaridade entre 0 e 1"
    )
    message: str = Field(
        ..., 
        description="Mensagem descritiva do resultado"
    )
    threshold: float = Field(
        ..., 
        description="Threshold usado para determinar match"
    )
    processing_time_ms: Optional[float] = Field(
        None, 
        description="Tempo de processamento em milissegundos"
    )
    timestamp: datetime = Field(
        default_factory=datetime.utcnow,
        description="Timestamp da validação"
    )
    
    class Config:
        json_schema_extra = {
            "example": {
                "status": "match",
                "similarity": 0.842,
                "message": "Face validation successful",
                "threshold": 0.40,
                "processing_time_ms": 245.5,
                "timestamp": "2025-11-03T12:30:00Z"
            }
        }


class FaceDetectionInfo(BaseModel):
    """Informações sobre detecção de face"""
    faces_detected: int = Field(..., description="Número de faces detectadas")
    bbox: Optional[list] = Field(None, description="Bounding box da face [x, y, w, h]")
    landmarks: Optional[list] = Field(None, description="Pontos de referência faciais")
    confidence: Optional[float] = Field(None, ge=0.0, le=1.0, description="Confiança da detecção")


class HealthCheckResponse(BaseModel):
    """Resposta do healthcheck"""
    status: Literal["healthy", "unhealthy"] = Field(..., description="Status do serviço")
    service: str = Field(..., description="Nome do serviço")
    version: str = Field(..., description="Versão do serviço")
    uptime_seconds: float = Field(..., description="Tempo de execução em segundos")
    model_loaded: bool = Field(..., description="Se o modelo está carregado")
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        json_schema_extra = {
            "example": {
                "status": "healthy",
                "service": "Facial Validation Service",
                "version": "1.0.0",
                "uptime_seconds": 3600.5,
                "model_loaded": True,
                "timestamp": "2025-11-03T12:30:00Z"
            }
        }


class ErrorResponse(BaseModel):
    """Resposta de erro padrão"""
    error: str = Field(..., description="Tipo de erro")
    message: str = Field(..., description="Mensagem de erro detalhada")
    details: Optional[dict] = Field(None, description="Detalhes adicionais do erro")
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        json_schema_extra = {
            "example": {
                "error": "ValidationError",
                "message": "No face detected in image1",
                "details": {"image": "image1", "reason": "no_face_detected"},
                "timestamp": "2025-11-03T12:30:00Z"
            }
        }


class MetricsResponse(BaseModel):
    """Resposta de métricas do serviço"""
    total_validations: int = Field(..., description="Total de validações realizadas")
    successful_validations: int = Field(..., description="Validações bem-sucedidas")
    failed_validations: int = Field(..., description="Validações com erro")
    average_processing_time_ms: float = Field(..., description="Tempo médio de processamento")
    matches: int = Field(..., description="Total de matches")
    no_matches: int = Field(..., description="Total de no_matches")
    uptime_seconds: float = Field(..., description="Tempo de execução")
    
    class Config:
        json_schema_extra = {
            "example": {
                "total_validations": 1000,
                "successful_validations": 950,
                "failed_validations": 50,
                "average_processing_time_ms": 234.5,
                "matches": 750,
                "no_matches": 200,
                "uptime_seconds": 86400
            }
        }


