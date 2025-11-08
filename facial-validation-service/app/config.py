"""
Configurações do Módulo de Validação Facial
"""
from pydantic_settings import BaseSettings
from typing import Optional
import os


class Settings(BaseSettings):
    """Configurações da aplicação"""
    
    # Informações do serviço
    SERVICE_NAME: str = "Facial Validation Service"
    VERSION: str = "1.0.0"
    DESCRIPTION: str = "Microserviço de validação facial usando InsightFace"
    
    # Servidor
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    RELOAD: bool = True
    
    # Ambiente
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    
    # Logs
    LOG_LEVEL: str = "INFO"
    LOG_FORMAT: str = "json"
    
    # InsightFace Model
    INSIGHTFACE_MODEL: str = "buffalo_l"  # buffalo_l, buffalo_sc, antelopev2
    DETECTION_WIDTH: int = 640
    DETECTION_HEIGHT: int = 640
    CTX_ID: int = -1  # -1 = CPU, 0 = GPU 0, 1 = GPU 1
    
    @property
    def DETECTION_SIZE(self) -> tuple:
        """Retorna tuple (width, height) para InsightFace"""
        return (self.DETECTION_WIDTH, self.DETECTION_HEIGHT)
    
    # Thresholds de validação
    SIMILARITY_THRESHOLD: float = 0.40  # 0.35-0.50 recomendado
    MIN_FACE_SIZE: int = 50  # Tamanho mínimo da face em pixels
    MAX_FACES: int = 1  # Máximo de faces por imagem
    
    # Limites de arquivo
    MAX_IMAGE_SIZE_MB: int = 10
    ALLOWED_EXTENSIONS: str = ".jpg,.jpeg,.png"
    
    @property
    def MAX_IMAGE_SIZE_BYTES(self) -> int:
        """Retorna tamanho máximo em bytes"""
        return self.MAX_IMAGE_SIZE_MB * 1024 * 1024
    
    @property
    def ALLOWED_EXTENSIONS_LIST(self) -> list:
        """Retorna lista de extensões permitidas"""
        return [ext.strip() for ext in self.ALLOWED_EXTENSIONS.split(",")]
    
    # Performance
    INFERENCE_TIMEOUT: int = 30  # segundos
    ENABLE_GPU: bool = False
    
    # Cache Redis (opcional)
    REDIS_ENABLED: bool = False
    REDIS_HOST: str = "localhost"
    REDIS_PORT: int = 6379
    REDIS_PASSWORD: Optional[str] = None
    REDIS_DB: int = 0
    REDIS_TTL: int = 3600  # 1 hora
    
    # CORS
    CORS_ORIGINS: str = "*"
    CORS_CREDENTIALS: bool = True
    CORS_METHODS: str = "*"
    CORS_HEADERS: str = "*"
    
    @property
    def CORS_ORIGINS_LIST(self) -> list:
        """Retorna lista de origins permitidas"""
        if self.CORS_ORIGINS == "*":
            return ["*"]
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",")]
    
    # Rate Limiting
    RATE_LIMIT_ENABLED: bool = True
    RATE_LIMIT_CALLS: int = 100
    RATE_LIMIT_PERIOD: int = 60  # segundos
    
    # Segurança
    API_KEY_ENABLED: bool = False
    API_KEY: Optional[str] = None
    
    # Paths
    MODELS_PATH: str = "models"
    TEMP_PATH: str = "temp"
    LOGS_PATH: str = "logs"
    
    # Liveness Detection (futuro)
    LIVENESS_ENABLED: bool = False
    LIVENESS_THRESHOLD: float = 0.7
    
    # Métricas
    ENABLE_METRICS: bool = True
    METRICS_PORT: int = 9090
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = True


# Instância global das configurações
settings = Settings()


def get_settings() -> Settings:
    """Retorna as configurações da aplicação"""
    return settings

