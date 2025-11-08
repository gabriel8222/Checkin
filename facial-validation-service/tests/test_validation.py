"""
Testes para o módulo de validação facial
"""
import pytest
from fastapi.testclient import TestClient
from pathlib import Path
import sys

# Adicionar path do app
sys.path.insert(0, str(Path(__file__).parent.parent))

from app.main import app

client = TestClient(app)


class TestHealthEndpoints:
    """Testes dos endpoints de health"""
    
    def test_root_endpoint(self):
        """Testa endpoint raiz"""
        response = client.get("/")
        assert response.status_code == 200
        data = response.json()
        assert "service" in data
        assert "version" in data
        assert data["status"] == "running"
    
    def test_health_check(self):
        """Testa health check"""
        response = client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert "status" in data
        assert "model_loaded" in data
        assert "uptime_seconds" in data


class TestMetricsEndpoints:
    """Testes dos endpoints de métricas"""
    
    def test_get_metrics(self):
        """Testa obtenção de métricas"""
        response = client.get("/metrics")
        assert response.status_code == 200
        data = response.json()
        assert "total_validations" in data
        assert "successful_validations" in data
        assert "failed_validations" in data
    
    def test_reset_metrics(self):
        """Testa reset de métricas"""
        response = client.post("/metrics/reset")
        assert response.status_code == 200
        assert "message" in response.json()


class TestValidationEndpoint:
    """Testes do endpoint de validação"""
    
    def test_validate_face_missing_images(self):
        """Testa validação sem enviar imagens"""
        response = client.post("/validate_face")
        assert response.status_code == 422  # Unprocessable Entity
    
    def test_validate_face_invalid_format(self):
        """Testa validação com formato inválido"""
        files = {
            "image1": ("test.txt", b"not an image", "text/plain"),
            "image2": ("test.txt", b"not an image", "text/plain")
        }
        response = client.post("/validate_face", files=files)
        assert response.status_code == 400
    
    # def test_validate_face_success(self):
    #     """Testa validação bem-sucedida"""
    #     # Este teste requer imagens reais
    #     # Descomentado quando tiver imagens de teste
    #     pass


@pytest.mark.asyncio
class TestFaceEngine:
    """Testes do motor facial"""
    
    def test_engine_initialization(self):
        """Testa inicialização do motor"""
        from app.core.face_engine import get_face_engine
        engine = get_face_engine()
        assert engine is not None
        assert engine.model_loaded is True
    
    def test_similarity_calculation(self):
        """Testa cálculo de similaridade"""
        from app.core.face_engine import get_face_engine
        import numpy as np
        
        engine = get_face_engine()
        
        # Embeddings idênticos
        emb1 = np.random.rand(512)
        emb2 = emb1.copy()
        similarity = engine.calculate_similarity(emb1, emb2)
        assert similarity > 0.99  # Deve ser ~1.0
        
        # Embeddings diferentes
        emb3 = np.random.rand(512)
        similarity = engine.calculate_similarity(emb1, emb3)
        assert 0.0 <= similarity <= 1.0


class TestUtils:
    """Testes das funções utilitárias"""
    
    def test_validate_image_size(self):
        """Testa validação de tamanho de imagem"""
        from app.core.utils import validate_image_size
        from app.config import settings
        
        # Tamanho válido
        assert validate_image_size(1024) is True
        
        # Tamanho inválido
        assert validate_image_size(settings.MAX_IMAGE_SIZE_BYTES + 1) is False
    
    def test_validate_image_format(self):
        """Testa validação de formato de imagem"""
        from app.core.utils import validate_image_format
        
        # Formatos válidos
        assert validate_image_format("test.jpg") is True
        assert validate_image_format("test.jpeg") is True
        assert validate_image_format("test.png") is True
        
        # Formatos inválidos
        assert validate_image_format("test.txt") is False
        assert validate_image_format("test.pdf") is False
    
    def test_generate_image_hash(self):
        """Testa geração de hash de imagem"""
        from app.core.utils import generate_image_hash
        
        data = b"test image data"
        hash1 = generate_image_hash(data)
        hash2 = generate_image_hash(data)
        
        # Hashes iguais para mesmos dados
        assert hash1 == hash2
        assert len(hash1) == 64  # SHA256 hex
    
    def test_metrics_collector(self):
        """Testa coletor de métricas"""
        from app.core.utils import MetricsCollector
        
        collector = MetricsCollector()
        
        # Registrar validações
        collector.record_validation("match", 100.0)
        collector.record_validation("no_match", 150.0)
        collector.record_validation("error", 200.0)
        
        metrics = collector.get_metrics()
        
        assert metrics["total_validations"] == 3
        assert metrics["matches"] == 1
        assert metrics["no_matches"] == 1
        assert metrics["failed_validations"] == 1


if __name__ == "__main__":
    pytest.main([__file__, "-v"])


