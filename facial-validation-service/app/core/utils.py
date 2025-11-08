"""
Funções utilitárias
"""
import logging
import sys
from pathlib import Path
from typing import Optional
import json
from datetime import datetime
import hashlib
import base64

from app.config import settings


def setup_logging() -> None:
    """Configura o sistema de logs"""
    
    # Criar diretório de logs
    log_dir = Path(settings.LOGS_PATH)
    log_dir.mkdir(parents=True, exist_ok=True)
    
    # Configurar formato
    log_format = '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    
    # Configurar nível
    log_level = getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO)
    
    # Configurar handler de console
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setLevel(log_level)
    console_handler.setFormatter(logging.Formatter(log_format))
    
    # Configurar handler de arquivo
    file_handler = logging.FileHandler(
        log_dir / f"facial_validation_{datetime.now().strftime('%Y%m%d')}.log"
    )
    file_handler.setLevel(log_level)
    file_handler.setFormatter(logging.Formatter(log_format))
    
    # Configurar logger raiz
    root_logger = logging.getLogger()
    root_logger.setLevel(log_level)
    root_logger.addHandler(console_handler)
    root_logger.addHandler(file_handler)
    
    # Silenciar logs verbosos de bibliotecas
    logging.getLogger("urllib3").setLevel(logging.WARNING)
    logging.getLogger("asyncio").setLevel(logging.WARNING)


def validate_image_size(file_size: int) -> bool:
    """
    Valida o tamanho do arquivo de imagem
    
    Args:
        file_size: Tamanho do arquivo em bytes
        
    Returns:
        True se válido, False caso contrário
    """
    return file_size <= settings.MAX_IMAGE_SIZE_BYTES


def validate_image_format(filename: str) -> bool:
    """
    Valida o formato do arquivo de imagem
    
    Args:
        filename: Nome do arquivo
        
    Returns:
        True se válido, False caso contrário
    """
    ext = Path(filename).suffix.lower()
    return ext in settings.ALLOWED_EXTENSIONS_LIST


def generate_image_hash(image_bytes: bytes) -> str:
    """
    Gera hash SHA256 da imagem para cache
    
    Args:
        image_bytes: Bytes da imagem
        
    Returns:
        Hash hexadecimal
    """
    return hashlib.sha256(image_bytes).hexdigest()


def encode_embedding(embedding) -> str:
    """
    Codifica embedding para Base64
    
    Args:
        embedding: Array NumPy do embedding
        
    Returns:
        String Base64
    """
    import numpy as np
    return base64.b64encode(embedding.tobytes()).decode('utf-8')


def decode_embedding(encoded: str, shape: tuple) -> 'np.ndarray':
    """
    Decodifica embedding de Base64
    
    Args:
        encoded: String Base64
        shape: Shape do array original
        
    Returns:
        Array NumPy
    """
    import numpy as np
    bytes_data = base64.b64decode(encoded)
    return np.frombuffer(bytes_data, dtype=np.float32).reshape(shape)


def format_error_response(error_type: str, message: str, details: Optional[dict] = None) -> dict:
    """
    Formata resposta de erro padrão
    
    Args:
        error_type: Tipo do erro
        message: Mensagem de erro
        details: Detalhes adicionais
        
    Returns:
        Dict com resposta formatada
    """
    return {
        "error": error_type,
        "message": message,
        "details": details or {},
        "timestamp": datetime.utcnow().isoformat()
    }


def sanitize_filename(filename: str) -> str:
    """
    Sanitiza nome de arquivo
    
    Args:
        filename: Nome do arquivo original
        
    Returns:
        Nome sanitizado
    """
    import re
    # Remover caracteres especiais
    filename = re.sub(r'[^\w\s.-]', '', filename)
    # Limitar tamanho
    if len(filename) > 255:
        filename = filename[:255]
    return filename


class MetricsCollector:
    """Coletor de métricas do serviço"""
    
    def __init__(self):
        self.total_validations = 0
        self.successful_validations = 0
        self.failed_validations = 0
        self.matches = 0
        self.no_matches = 0
        self.processing_times = []
        self.start_time = datetime.utcnow()
    
    def record_validation(self, status: str, processing_time: float):
        """Registra uma validação"""
        self.total_validations += 1
        
        if status == "error":
            self.failed_validations += 1
        else:
            self.successful_validations += 1
            if status == "match":
                self.matches += 1
            elif status == "no_match":
                self.no_matches += 1
        
        self.processing_times.append(processing_time)
        
        # Manter apenas últimas 1000 medições
        if len(self.processing_times) > 1000:
            self.processing_times = self.processing_times[-1000:]
    
    def get_metrics(self) -> dict:
        """Retorna métricas coletadas"""
        uptime = (datetime.utcnow() - self.start_time).total_seconds()
        avg_time = sum(self.processing_times) / len(self.processing_times) if self.processing_times else 0
        
        return {
            "total_validations": self.total_validations,
            "successful_validations": self.successful_validations,
            "failed_validations": self.failed_validations,
            "average_processing_time_ms": round(avg_time, 2),
            "matches": self.matches,
            "no_matches": self.no_matches,
            "uptime_seconds": round(uptime, 2)
        }
    
    def reset(self):
        """Reseta as métricas"""
        self.__init__()


# Instância global do coletor de métricas
metrics_collector = MetricsCollector()

