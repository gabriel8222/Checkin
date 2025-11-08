"use client";

import { useState, useRef } from 'react';
import { Button } from '@/components/atoms/Button';
import { ocrService, type ExtractedData } from '@/services/ocrService';

interface DocumentUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOCRComplete?: (extractedData: ExtractedData) => void;
}

interface UploadedFile {
  file: File;
  id: string;
  preview?: string;
}

export default function DocumentUploadModal({ 
  isOpen, 
  onClose, 
  onOCRComplete 
}: DocumentUploadModalProps) {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isProcessingOCR, setIsProcessingOCR] = useState(false);
  const [ocrResults, setOcrResults] = useState<ExtractedData>({});
  const [selectedFile, setSelectedFile] = useState<UploadedFile | null>(null);
  const [ocrError, setOcrError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;

    const fileArray = Array.from(files);
    const validFiles = fileArray.filter(file => {
      // Verificar tamanho (10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert(`Arquivo ${file.name} excede o tamanho máximo de 10MB`);
        return false;
      }
      return true;
    });

    const newFiles: UploadedFile[] = validFiles.map(file => ({
      file,
      id: Math.random().toString(36).substr(2, 9),
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined
    }));

    setUploadedFiles(prev => [...prev, ...newFiles]);
    
    // Processar OCR automaticamente para o primeiro arquivo
    if (newFiles.length > 0 && !selectedFile) {
      setSelectedFile(newFiles[0]);
      processOCR(newFiles[0]);
    }
  };

  const processOCR = async (uploadedFile: UploadedFile) => {
    setIsProcessingOCR(true);
    setSelectedFile(uploadedFile);
    setOcrError('');
    
    try {
      // Usar o serviço OCR real
      const result = await ocrService.processDocument(uploadedFile.file);
      
      if (result.success && result.data) {
        setOcrResults(result.data);
        
        // Chamar callback com dados extraídos
        if (onOCRComplete) {
          onOCRComplete(result.data);
        }
      } else {
        setOcrError(result.error || 'Erro desconhecido no processamento OCR');
        setOcrResults({});
      }
    } catch (error) {
      console.error('Erro no processamento OCR:', error);
      setOcrError('Erro ao processar OCR do documento');
      setOcrResults({});
    } finally {
      setIsProcessingOCR(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(e.target.files);
  };

  const removeFile = (fileId: string) => {
    setUploadedFiles(prev => {
      const fileToRemove = prev.find(f => f.id === fileId);
      if (fileToRemove?.preview) {
        URL.revokeObjectURL(fileToRemove.preview);
      }
      return prev.filter(f => f.id !== fileId);
    });
    
    if (selectedFile?.id === fileId) {
      setSelectedFile(null);
      setOcrResults({});
      setOcrError('');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleUseExtractedData = () => {
    if (onOCRComplete) {
      onOCRComplete(ocrResults);
    }
    onClose();
  };

  const handleClose = () => {
    // Limpar URLs de preview
    uploadedFiles.forEach(file => {
      if (file.preview) {
        URL.revokeObjectURL(file.preview);
      }
    });
    setUploadedFiles([]);
    setSelectedFile(null);
    setOcrResults({});
    setOcrError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-card border border-border rounded-lg w-full max-w-6xl h-[80vh] mx-4 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-2xl font-bold text-foreground">Upload de Documentos com OCR</h2>
          <Button variant="outline" onClick={handleClose} className="p-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Button>
        </div>

        {/* Content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left Section - Upload */}
          <div className="w-1/2 p-6 border-r border-border overflow-y-auto">
            <h3 className="text-lg font-semibold text-foreground mb-4">Upload de Documentos</h3>
            
            {/* Área de Upload */}
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors mb-6 ${
                isDragOver
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <div className="space-y-4">
                <div className="text-4xl">📄</div>
                <div>
                  <h4 className="text-lg font-medium text-foreground">
                    Arraste e solte arquivos aqui
                  </h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    ou clique para selecionar arquivos
                  </p>
                </div>
                
                <div className="text-xs text-muted-foreground">
                  Formatos aceitos: image/*,.pdf | Tamanho máximo: 10MB
                </div>

                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Selecionar Arquivos
                </Button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf"
                  multiple
                  onChange={handleFileInputChange}
                  className="hidden"
                />
              </div>
            </div>

            {/* Lista de Arquivos */}
            {uploadedFiles.length > 0 && (
              <div className="space-y-4">
                <h4 className="font-medium text-foreground">Arquivos Enviados</h4>
                <div className="space-y-2">
                  {uploadedFiles.map((uploadedFile) => (
                    <div
                      key={uploadedFile.id}
                      className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                        selectedFile?.id === uploadedFile.id
                          ? 'bg-primary/10 border-primary'
                          : 'bg-muted border-border hover:bg-accent'
                      }`}
                      onClick={() => processOCR(uploadedFile)}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="text-2xl">
                          {uploadedFile.file.type.startsWith('image/') ? '🖼️' : '📄'}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {uploadedFile.file.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatFileSize(uploadedFile.file.size)}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {isProcessingOCR && selectedFile?.id === uploadedFile.id && (
                          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                            <span>Processando...</span>
                          </div>
                        )}
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFile(uploadedFile.id);
                          }}
                        >
                          🗑️
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Preview */}
            {selectedFile && (
              <div className="mt-6">
                <h4 className="font-medium text-foreground mb-2">Preview</h4>
                <div className="border border-border rounded-lg p-4">
                  {selectedFile.preview ? (
                    <img
                      src={selectedFile.preview}
                      alt={selectedFile.file.name}
                      className="w-full h-32 object-cover rounded"
                    />
                  ) : (
                    <div className="w-full h-32 bg-muted rounded flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-2xl">📄</div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {selectedFile.file.name.split('.').pop()?.toUpperCase()}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Section - OCR Results */}
          <div className="w-1/2 p-6 overflow-y-auto">
            <h3 className="text-lg font-semibold text-foreground mb-4">Resultado do OCR</h3>
            
            {isProcessingOCR ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Processando documento...</p>
                </div>
              </div>
            ) : ocrError ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <div className="text-4xl mb-4">❌</div>
                  <p className="text-red-500 mb-2">Erro no processamento</p>
                  <p className="text-sm text-muted-foreground">{ocrError}</p>
                </div>
              </div>
            ) : Object.keys(ocrResults).length > 0 ? (
              <div className="space-y-4">
                <div className="bg-muted rounded-lg p-4 space-y-3">
                  {ocrResults.nome && (
                    <div>
                      <span className="font-medium text-foreground">Nome: </span>
                      <span className="text-foreground">{ocrResults.nome}</span>
                    </div>
                  )}
                  {ocrResults.cpf && (
                    <div>
                      <span className="font-medium text-foreground">CPF: </span>
                      <span className="text-foreground">{ocrResults.cpf}</span>
                    </div>
                  )}
                  {ocrResults.rg && (
                    <div>
                      <span className="font-medium text-foreground">RG: </span>
                      <span className="text-foreground">{ocrResults.rg}</span>
                    </div>
                  )}
                  {ocrResults.dataNascimento && (
                    <div>
                      <span className="font-medium text-foreground">Data de Nascimento: </span>
                      <span className="text-foreground">{ocrResults.dataNascimento}</span>
                    </div>
                  )}
                  {ocrResults.endereco && (
                    <div>
                      <span className="font-medium text-foreground">Endereço: </span>
                      <span className="text-foreground">{ocrResults.endereco}</span>
                    </div>
                  )}
                  {ocrResults.telefone && (
                    <div>
                      <span className="font-medium text-foreground">Telefone: </span>
                      <span className="text-foreground">{ocrResults.telefone}</span>
                    </div>
                  )}
                  {ocrResults.email && (
                    <div>
                      <span className="font-medium text-foreground">Email: </span>
                      <span className="text-foreground">{ocrResults.email}</span>
                    </div>
                  )}
                  {ocrResults.documento && (
                    <div>
                      <span className="font-medium text-foreground">Documento: </span>
                      <span className="text-foreground">{ocrResults.documento}</span>
                    </div>
                  )}
                  {ocrResults.orgaoEmissor && (
                    <div>
                      <span className="font-medium text-foreground">Órgão Emissor: </span>
                      <span className="text-foreground">{ocrResults.orgaoEmissor}</span>
                    </div>
                  )}
                  {ocrResults.validade && (
                    <div>
                      <span className="font-medium text-foreground">Validade: </span>
                      <span className="text-foreground">{ocrResults.validade}</span>
                    </div>
                  )}
                </div>

                <div className="flex space-x-2">
                  <Button onClick={handleUseExtractedData} className="flex-1">
                    Usar Dados Extraídos
                  </Button>
                  <Button variant="outline" onClick={() => setOcrResults({})}>
                    Limpar
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-64">
                <div className="text-center text-muted-foreground">
                  <div className="text-4xl mb-4">📄</div>
                  <p>Selecione um documento para processar OCR</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 