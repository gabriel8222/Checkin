/**
 * Camera Manager - Singleton
 * Garante que apenas UMA câmera esteja ativa por vez
 */

type CameraType = 'QR' | 'FACIAL' | null;

class CameraManager {
  private static instance: CameraManager;
  private activeCameraType: CameraType = null;
  private listeners: Set<(type: CameraType) => void> = new Set();

  private constructor() {}

  static getInstance(): CameraManager {
    if (!CameraManager.instance) {
      CameraManager.instance = new CameraManager();
    }
    return CameraManager.instance;
  }

  /**
   * Solicita ativação de uma câmera
   * Retorna Promise que resolve quando é seguro ativar
   */
  async requestCamera(type: CameraType): Promise<boolean> {
    console.log(`[CameraManager] 🎥 Solicitação de câmera: ${type} (atual: ${this.activeCameraType})`);
    
    // Se já é a mesma câmera, permitir
    if (this.activeCameraType === type) {
      console.log(`[CameraManager] ✅ Câmera ${type} já está ativa`);
      return true;
    }

    // Se há outra câmera ativa, aguardar liberação
    if (this.activeCameraType !== null) {
      console.log(`[CameraManager] ⏳ Aguardando liberação da câmera ${this.activeCameraType}...`);
      
      // Aguardar até 5 segundos pela liberação
      const maxWaitTime = 5000;
      const startTime = Date.now();
      
      while (this.activeCameraType !== null && (Date.now() - startTime) < maxWaitTime) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      if (this.activeCameraType !== null) {
        console.error(`[CameraManager] ❌ Timeout aguardando liberação da câmera ${this.activeCameraType}`);
        // Forçar liberação
        this.releaseCamera(this.activeCameraType);
      }
    }
    
    // Não aguardar aqui - deixar a tela FacialCapture controlar o timing de 4 segundos
    console.log(`[CameraManager] ✅ Câmera anterior liberada, prosseguindo...`);

    // Ativar nova câmera
    this.activeCameraType = type;
    this.notifyListeners(type);
    console.log(`[CameraManager] ✅ Câmera ${type} ativada após delay de segurança`);
    
    return true;
  }

  /**
   * Libera a câmera ativa
   */
  releaseCamera(type: CameraType): void {
    if (this.activeCameraType === type) {
      console.log(`[CameraManager] 🔴 Liberando câmera: ${type}`);
      this.activeCameraType = null;
      this.notifyListeners(null);
    } else {
      console.warn(`[CameraManager] ⚠️ Tentativa de liberar câmera ${type}, mas ativa é ${this.activeCameraType}`);
    }
  }

  /**
   * Verifica se uma câmera está ativa
   */
  isActive(type: CameraType): boolean {
    return this.activeCameraType === type;
  }

  /**
   * Retorna o tipo de câmera ativa
   */
  getActiveCamera(): CameraType {
    return this.activeCameraType;
  }

  /**
   * Força liberação de TODAS as câmeras
   */
  forceReleaseAll(): void {
    console.log(`[CameraManager] 🔴 FORÇANDO liberação de TODAS as câmeras`);
    this.activeCameraType = null;
    this.notifyListeners(null);
  }

  /**
   * Adiciona listener para mudanças
   */
  addListener(callback: (type: CameraType) => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  /**
   * Notifica listeners
   */
  private notifyListeners(type: CameraType): void {
    this.listeners.forEach(listener => listener(type));
  }
}

// Exportar instância singleton
export const cameraManager = CameraManager.getInstance();

