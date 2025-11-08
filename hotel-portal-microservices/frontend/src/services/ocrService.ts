// Serviço para processamento OCR de documentos
// Pode ser conectado a APIs como Google Vision, AWS Textract, Azure Computer Vision, etc.

export interface ExtractedData {
  nome?: string;
  cpf?: string;
  rg?: string;
  dataNascimento?: string;
  endereco?: string;
  telefone?: string;
  email?: string;
  documento?: string;
  orgaoEmissor?: string;
  validade?: string;
}

export interface OCRResult {
  success: boolean;
  data?: ExtractedData;
  error?: string;
  confidence?: number;
  processingTime?: number;
}

class OCRService {
  private apiUrl: string;
  private apiKey: string;

  constructor() {
    // Configurações da API OCR (pode ser Google Vision, AWS Textract, etc.)
    this.apiUrl = process.env.NEXT_PUBLIC_OCR_API_URL || '';
    this.apiKey = process.env.NEXT_PUBLIC_OCR_API_KEY || '';
  }

  /**
   * Processa um documento usando OCR
   * @param file - Arquivo (imagem ou PDF) para processar
   * @returns Promise com os dados extraídos
   */
  async processDocument(file: File): Promise<OCRResult> {
    const startTime = Date.now();

    try {
      // Verificar se é um arquivo válido
      if (!this.isValidFile(file)) {
        return {
          success: false,
          error: 'Tipo de arquivo não suportado. Use imagens (JPG, PNG) ou PDF.',
        };
      }

      // Verificar tamanho do arquivo (máximo 10MB)
      if (file.size > 10 * 1024 * 1024) {
        return {
          success: false,
          error: 'Arquivo muito grande. Tamanho máximo: 10MB',
        };
      }

      // Se não há API configurada, usar mock
      if (!this.apiUrl || !this.apiKey) {
        return this.mockOCRProcessing(file);
      }

      // Processar com API real
      return await this.processWithAPI(file);

    } catch (error) {
      console.error('Erro no processamento OCR:', error);
      return {
        success: false,
        error: 'Erro interno no processamento OCR',
        processingTime: Date.now() - startTime,
      };
    }
  }

  /**
   * Processa documento usando API real
   */
  private async processWithAPI(file: File): Promise<OCRResult> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${this.apiUrl}/ocr`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const result = await response.json();
    return {
      success: true,
      data: this.parseOCRResponse(result),
      confidence: result.confidence,
      processingTime: result.processingTime,
    };
  }

  /**
   * Mock do processamento OCR para desenvolvimento
   */
  private async mockOCRProcessing(file: File): Promise<OCRResult> {
    // Simular tempo de processamento
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Dados mock baseados no tipo de arquivo
    const mockData: ExtractedData = {
      nome: 'João Silva Santos',
      cpf: '123.456.789-00',
      rg: '12.345.678-9',
      dataNascimento: '15/03/1985',
      endereco: 'Rua das Flores, 123 - Centro - São Paulo/SP',
      telefone: '(11) 99999-9999',
      email: 'joao.silva@email.com',
      documento: 'CNH',
      orgaoEmissor: 'DETRAN-SP',
      validade: '15/03/2030',
    };

    return {
      success: true,
      data: mockData,
      confidence: 0.95,
      processingTime: 2000,
    };
  }

  /**
   * Valida se o arquivo é suportado
   */
  private isValidFile(file: File): boolean {
    const supportedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
      'application/pdf',
    ];
    return supportedTypes.includes(file.type);
  }

  /**
   * Converte resposta da API para formato padronizado
   */
  private parseOCRResponse(apiResponse: any): ExtractedData {
    // Implementar parsing específico da API utilizada
    // Exemplo para Google Vision API:
    return {
      nome: this.extractField(apiResponse, ['nome', 'name', 'full_name']),
      cpf: this.extractField(apiResponse, ['cpf', 'document_number']),
      rg: this.extractField(apiResponse, ['rg', 'identity_number']),
      dataNascimento: this.extractField(apiResponse, ['data_nascimento', 'birth_date', 'date_of_birth']),
      endereco: this.extractField(apiResponse, ['endereco', 'address']),
      telefone: this.extractField(apiResponse, ['telefone', 'phone', 'phone_number']),
      email: this.extractField(apiResponse, ['email', 'e_mail']),
      documento: this.extractField(apiResponse, ['documento', 'document_type']),
      orgaoEmissor: this.extractField(apiResponse, ['orgao_emissor', 'issuing_authority']),
      validade: this.extractField(apiResponse, ['validade', 'expiry_date', 'valid_until']),
    };
  }

  /**
   * Extrai campo da resposta da API com fallbacks
   */
  private extractField(response: any, possibleKeys: string[]): string | undefined {
    for (const key of possibleKeys) {
      if (response[key]) {
        return response[key];
      }
    }
    return undefined;
  }

  /**
   * Valida CPF brasileiro
   */
  validateCPF(cpf: string): boolean {
    // Remove caracteres não numéricos
    const cleanCPF = cpf.replace(/\D/g, '');
    
    if (cleanCPF.length !== 11) return false;
    
    // Verifica se todos os dígitos são iguais
    if (/^(\d)\1{10}$/.test(cleanCPF)) return false;
    
    // Validação do primeiro dígito verificador
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(cleanCPF.charAt(i)) * (10 - i);
    }
    let remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cleanCPF.charAt(9))) return false;
    
    // Validação do segundo dígito verificador
    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += parseInt(cleanCPF.charAt(i)) * (11 - i);
    }
    remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cleanCPF.charAt(10))) return false;
    
    return true;
  }

  /**
   * Formata CPF
   */
  formatCPF(cpf: string): string {
    const cleanCPF = cpf.replace(/\D/g, '');
    return cleanCPF.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }

  /**
   * Formata telefone
   */
  formatPhone(phone: string): string {
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length === 11) {
      return cleanPhone.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    }
    if (cleanPhone.length === 10) {
      return cleanPhone.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    }
    return phone;
  }

  /**
   * Formata data
   */
  formatDate(date: string): string {
    if (!date) return '';
    
    // Tenta diferentes formatos
    const dateObj = new Date(date);
    if (isNaN(dateObj.getTime())) {
      // Se não conseguir fazer parse, retorna como está
      return date;
    }
    
    return dateObj.toLocaleDateString('pt-BR');
  }
}

// Instância singleton do serviço
export const ocrService = new OCRService();

export default ocrService; 