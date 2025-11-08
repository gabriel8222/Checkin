import { FaceClient } from '@azure/cognitiveservices-face';
import { ApiKeyCredentials } from '@azure/ms-rest-js';

interface FaceRecognitionConfig {
  endpoint: string;
  subscriptionKey: string;
  detectionModel: string;
  recognitionModel: string;
}

interface FaceDetectionResult {
  faceId: string;
  faceRectangle: {
    top: number;
    left: number;
    width: number;
    height: number;
  };
  faceAttributes?: {
    age?: number;
    gender?: string;
    smile?: number;
    facialHair?: {
      mustache: number;
      beard: number;
      sideburns: number;
    };
    glasses?: string;
  };
}

interface FaceVerifyResult {
  isIdentical: boolean;
  confidence: number;
}

class FaceRecognitionService {
  private config: FaceRecognitionConfig;
  private faceClient: FaceClient | null = null;

  constructor() {
    this.config = {
      endpoint: process.env.NEXT_PUBLIC_AZURE_FACE_ENDPOINT || '',
      subscriptionKey: process.env.NEXT_PUBLIC_AZURE_FACE_KEY || '',
      detectionModel: 'detection_03',
      recognitionModel: 'recognition_04'
    };

    // Inicializar cliente Azure se as credenciais estiverem disponíveis
    if (this.validateConfig()) {
      const credentials = new ApiKeyCredentials({ inHeader: { 'Ocp-Apim-Subscription-Key': this.config.subscriptionKey } });
      this.faceClient = new FaceClient(credentials, this.config.endpoint);
    }
  }

  /**
   * Detecta faces em uma imagem
   */
  async detectFaces(imageBlob: Blob): Promise<FaceDetectionResult[]> {
    try {
      // Se não temos cliente Azure, usar fetch direto
      if (!this.faceClient) {
        return this.detectFacesWithFetch(imageBlob);
      }

      // Converter Blob para Buffer
      const arrayBuffer = await imageBlob.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      // Usar Azure Face Client
      const result = await this.faceClient.face.detectWithStream(
        buffer,
        {
          returnFaceId: true,
          returnFaceAttributes: ['age', 'gender', 'smile', 'facialHair', 'glasses'],
          detectionModel: this.config.detectionModel as any
        }
      );

      // Converter resultado para nosso formato
      return result.map(face => ({
        faceId: face.faceId!,
        faceRectangle: {
          top: face.faceRectangle!.top,
          left: face.faceRectangle!.left,
          width: face.faceRectangle!.width,
          height: face.faceRectangle!.height
        },
        faceAttributes: face.faceAttributes ? {
          age: face.faceAttributes.age,
          gender: face.faceAttributes.gender,
          smile: face.faceAttributes.smile,
          facialHair: face.faceAttributes.facialHair ? {
            mustache: face.faceAttributes.facialHair.mustache,
            beard: face.faceAttributes.facialHair.beard,
            sideburns: face.faceAttributes.facialHair.sideburns
          } : undefined,
          glasses: face.faceAttributes.glasses
        } : undefined
      }));

    } catch (error) {
      console.error('Error detecting faces:', error);
      // Fallback para fetch se Azure client falhar
      return this.detectFacesWithFetch(imageBlob);
    }
  }

  /**
   * Detecta faces usando fetch direto (fallback)
   */
  private async detectFacesWithFetch(imageBlob: Blob): Promise<FaceDetectionResult[]> {
    try {
      const response = await fetch(
        `${this.config.endpoint}/face/v1.0/detect?returnFaceId=true&returnFaceAttributes=age,gender,smile,facialHair,glasses&detectionModel=${this.config.detectionModel}`,
        {
          method: 'POST',
          headers: {
            'Ocp-Apim-Subscription-Key': this.config.subscriptionKey,
            'Content-Type': 'application/octet-stream'
          },
          body: imageBlob
        }
      );

      if (!response.ok) {
        throw new Error(`Azure Face API error: ${response.status} ${response.statusText}`);
      }

      const faces = await response.json();
      return faces;
    } catch (error) {
      console.error('Error detecting faces with fetch:', error);
      throw error;
    }
  }

  /**
   * Verifica se duas faces são da mesma pessoa
   */
  async verifyFaces(faceId1: string, faceId2: string): Promise<FaceVerifyResult> {
    try {
      // Se não temos cliente Azure, usar fetch direto
      if (!this.faceClient) {
        return this.verifyFacesWithFetch(faceId1, faceId2);
      }

      // Usar Azure Face Client
      const result = await this.faceClient.face.verifyFaceToFace(faceId1, faceId2);
      
      return {
        isIdentical: result.isIdentical,
        confidence: result.confidence
      };

    } catch (error) {
      console.error('Error verifying faces:', error);
      // Fallback para fetch se Azure client falhar
      return this.verifyFacesWithFetch(faceId1, faceId2);
    }
  }

  /**
   * Verifica faces usando fetch direto (fallback)
   */
  private async verifyFacesWithFetch(faceId1: string, faceId2: string): Promise<FaceVerifyResult> {
    try {
      const response = await fetch(
        `${this.config.endpoint}/face/v1.0/verify`,
        {
          method: 'POST',
          headers: {
            'Ocp-Apim-Subscription-Key': this.config.subscriptionKey,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            faceId1,
            faceId2
          })
        }
      );

      if (!response.ok) {
        throw new Error(`Azure Face API error: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error verifying faces with fetch:', error);
      throw error;
    }
  }

  /**
   * Valida se a configuração está correta
   */
  private validateConfig(): boolean {
    return !!(this.config.endpoint && this.config.subscriptionKey);
  }

  /**
   * Captura foto da webcam
   */
  async captureFromWebcam(): Promise<Blob> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: 640, 
          height: 480,
          facingMode: 'user'
        } 
      });

      const video = document.createElement('video');
      video.srcObject = stream;
      video.play();

      return new Promise((resolve, reject) => {
        video.addEventListener('loadedmetadata', () => {
          const canvas = document.createElement('canvas');
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Could not get canvas context'));
            return;
          }

          ctx.drawImage(video, 0, 0);
          
          stream.getTracks().forEach(track => track.stop());
          
          canvas.toBlob((blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Could not capture image'));
            }
          }, 'image/jpeg', 0.8);
        });

        video.addEventListener('error', reject);
      });
    } catch (error) {
      console.error('Error capturing from webcam:', error);
      throw error;
    }
  }

  /**
   * Valida se a configuração está correta
   */
  validateConfig(): boolean {
    return !!(this.config.endpoint && this.config.subscriptionKey);
  }
}

export const faceRecognitionService = new FaceRecognitionService();
export default faceRecognitionService;
