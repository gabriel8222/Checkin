"""
Script para criar imagens de teste válidas
"""
import cv2
import numpy as np
from pathlib import Path
import urllib.request

def download_and_convert_image(url: str, output_path: str):
    """Baixa e converte imagem para formato válido"""
    print(f"Baixando: {url}")
    
    # Baixar imagem
    with urllib.request.urlopen(url) as response:
        image_data = response.read()
    
    # Converter para array NumPy
    np_arr = np.frombuffer(image_data, np.uint8)
    img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
    
    if img is None:
        print(f"  ❌ Erro ao decodificar imagem")
        return False
    
    # Salvar como JPG de qualidade
    cv2.imwrite(output_path, img, [cv2.IMWRITE_JPEG_QUALITY, 95])
    print(f"  ✅ Salvo: {output_path}")
    return True

def main():
    # Criar diretório
    test_dir = Path("test-images")
    test_dir.mkdir(exist_ok=True)
    
    print("="*60)
    print(" Criando imagens de teste válidas")
    print("="*60)
    print()
    
    # URLs de imagens de teste
    images = [
        {
            "url": "https://raw.githubusercontent.com/deepinsight/insightface/master/python-package/insightface/data/images/t1.jpg",
            "output": str(test_dir / "test_face_1.jpg")
        },
        {
            "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Cat03.jpg/481px-Cat03.jpg",
            "output": str(test_dir / "test_face_2.jpg")
        }
    ]
    
    for img_info in images:
        try:
            download_and_convert_image(img_info["url"], img_info["output"])
        except Exception as e:
            print(f"  ❌ Erro: {e}")
    
    print()
    print("="*60)
    print(" ✅ Imagens criadas!")
    print("="*60)
    print()
    print("Teste com:")
    print("  - test_face_1.jpg como image1 e image2 (match)")
    print()

if __name__ == "__main__":
    main()


