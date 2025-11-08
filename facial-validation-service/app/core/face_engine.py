"""
Motor de Reconhecimento Facial usando InsightFace
"""
import numpy as np
import cv2
from insightface.app import FaceAnalysis
from typing import Optional, Tuple, Dict
import logging
from pathlib import Path
import time

from app.config import settings

logger = logging.getLogger(__name__)


class FaceEngine:
    """
    Motor de processamento e validação facial
    """
    
    def __init__(self):
        """Inicializa o motor facial"""
        self.model_loaded = False
        self.face_app: Optional[FaceAnalysis] = None
        self._load_model()
        
    def _load_model(self) -> None:
        """Carrega o modelo InsightFace"""
        try:
            logger.info(f"Loading InsightFace model: {settings.INSIGHTFACE_MODEL}")
            start_time = time.time()
            
            # Criar diretório de modelos se não existir
            models_dir = Path(settings.MODELS_PATH)
            models_dir.mkdir(parents=True, exist_ok=True)
            
            # Inicializar FaceAnalysis (versão antiga não aceita providers aqui)
            self.face_app = FaceAnalysis(
                name=settings.INSIGHTFACE_MODEL,
                root=str(models_dir)
            )
            
            # Preparar modelo (providers configurados aqui na versão antiga)
            ctx_id = settings.CTX_ID if settings.ENABLE_GPU else -1
            self.face_app.prepare(
                ctx_id=ctx_id,
                det_size=settings.DETECTION_SIZE
            )
            
            load_time = time.time() - start_time
            self.model_loaded = True
            
            logger.info(f"Model loaded successfully in {load_time:.2f}s")
            logger.info(f"Using device: {'GPU' if settings.ENABLE_GPU else 'CPU'}")
            
        except Exception as e:
            logger.error(f"Failed to load model: {str(e)}")
            self.model_loaded = False
            raise
    
    def decode_image(self, image_bytes: bytes) -> Optional[np.ndarray]:
        """
        Decodifica bytes de imagem para array NumPy
        
        Args:
            image_bytes: Bytes da imagem
            
        Returns:
            Array NumPy BGR ou None se falhar
        """
        try:
            # Converter bytes para array NumPy
            np_arr = np.frombuffer(image_bytes, np.uint8)
            
            # Decodificar imagem
            img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
            
            if img is None:
                logger.error("Failed to decode image")
                return None
            
            # Validar tamanho da imagem
            height, width = img.shape[:2]
            if height < settings.MIN_FACE_SIZE or width < settings.MIN_FACE_SIZE:
                logger.error(f"Image too small: {width}x{height}")
                return None
            
            return img
            
        except Exception as e:
            logger.error(f"Error decoding image: {str(e)}")
            return None
    
    def detect_face(self, img: np.ndarray) -> Optional[Dict]:
        """
        Detecta face na imagem e extrai embedding
        
        Args:
            img: Array NumPy da imagem BGR
            
        Returns:
            Dict com informações da face ou None
        """
        try:
            if not self.model_loaded:
                logger.error("Model not loaded")
                return None
            
            # Detectar faces
            faces = self.face_app.get(img)
            
            if not faces or len(faces) == 0:
                logger.warning("No face detected in image")
                return None
            
            if len(faces) > settings.MAX_FACES:
                logger.warning(f"Multiple faces detected: {len(faces)}")
                # Usar a face com maior confiança
                faces = sorted(faces, key=lambda x: x.det_score, reverse=True)
            
            # Pegar a primeira (melhor) face
            face = faces[0]
            
            # Extrair informações
            result = {
                'embedding': face.embedding,
                'bbox': face.bbox.tolist(),
                'det_score': float(face.det_score),
                'landmarks': face.landmark_2d_106.tolist() if hasattr(face, 'landmark_2d_106') else None,
                'age': int(face.age) if hasattr(face, 'age') else None,
                'gender': int(face.gender) if hasattr(face, 'gender') else None
            }
            
            logger.debug(f"Face detected with confidence: {face.det_score:.3f}")
            
            return result
            
        except Exception as e:
            logger.error(f"Error detecting face: {str(e)}")
            return None
    
    def calculate_similarity(
        self, 
        embedding1: np.ndarray, 
        embedding2: np.ndarray
    ) -> float:
        """
        Calcula similaridade cosine entre dois embeddings
        
        Args:
            embedding1: Primeiro embedding
            embedding2: Segundo embedding
            
        Returns:
            Similaridade entre 0 e 1
        """
        try:
            # Normalizar embeddings
            embedding1 = embedding1 / np.linalg.norm(embedding1)
            embedding2 = embedding2 / np.linalg.norm(embedding2)
            
            # Calcular cosine similarity
            similarity = float(np.dot(embedding1, embedding2))
            
            # Garantir que está no range [0, 1]
            similarity = max(0.0, min(1.0, similarity))
            
            logger.debug(f"Similarity calculated: {similarity:.3f}")
            
            return similarity
            
        except Exception as e:
            logger.error(f"Error calculating similarity: {str(e)}")
            return 0.0
    
    def validate_faces(
        self, 
        image1_bytes: bytes, 
        image2_bytes: bytes
    ) -> Tuple[str, float, str, Dict]:
        """
        Valida duas imagens faciais
        
        Args:
            image1_bytes: Bytes da primeira imagem (cadastro)
            image2_bytes: Bytes da segunda imagem (captura)
            
        Returns:
            Tupla (status, similarity, message, details)
        """
        start_time = time.time()
        
        try:
            # Decodificar imagens
            logger.info("Decoding images...")
            img1 = self.decode_image(image1_bytes)
            img2 = self.decode_image(image2_bytes)
            
            if img1 is None:
                return "error", 0.0, "Failed to decode image1", {"error": "decode_failed", "image": "image1"}
            
            if img2 is None:
                return "error", 0.0, "Failed to decode image2", {"error": "decode_failed", "image": "image2"}
            
            # Detectar faces
            logger.info("Detecting faces...")
            face1 = self.detect_face(img1)
            face2 = self.detect_face(img2)
            
            if face1 is None:
                return "error", 0.0, "No face detected in image1", {"error": "no_face_detected", "image": "image1"}
            
            if face2 is None:
                return "error", 0.0, "No face detected in image2", {"error": "no_face_detected", "image": "image2"}
            
            # Calcular similaridade
            logger.info("Calculating similarity...")
            similarity = self.calculate_similarity(
                face1['embedding'], 
                face2['embedding']
            )
            
            # Determinar match
            is_match = similarity >= settings.SIMILARITY_THRESHOLD
            status = "match" if is_match else "no_match"
            
            # Mensagem
            if is_match:
                message = f"Face validation successful (similarity: {similarity:.3f})"
            else:
                message = f"Faces do not match (similarity: {similarity:.3f})"
            
            # Detalhes adicionais
            processing_time = (time.time() - start_time) * 1000  # ms
            details = {
                "face1_confidence": face1['det_score'],
                "face2_confidence": face2['det_score'],
                "processing_time_ms": round(processing_time, 2)
            }
            
            logger.info(f"Validation completed: {status} (similarity: {similarity:.3f})")
            
            return status, similarity, message, details
            
        except Exception as e:
            logger.error(f"Error in face validation: {str(e)}")
            return "error", 0.0, f"Validation error: {str(e)}", {"error": str(e)}
    
    def is_model_loaded(self) -> bool:
        """Verifica se o modelo está carregado"""
        return self.model_loaded


# Instância global do motor (singleton)
face_engine: Optional[FaceEngine] = None


def get_face_engine() -> FaceEngine:
    """Retorna a instância do motor facial"""
    global face_engine
    if face_engine is None:
        face_engine = FaceEngine()
    return face_engine


