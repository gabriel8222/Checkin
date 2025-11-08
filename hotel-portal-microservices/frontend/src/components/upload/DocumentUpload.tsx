"use client";

import { useState, useRef } from 'react';
import { Button } from '@/components/atoms/Button';

interface DocumentUploadProps {
  onUpload: (file: File) => void;
  onOCRComplete?: (text: string) => void;
  accept?: string;
  maxSize?: number; // em MB
  multiple?: boolean;
  dragAndDrop?: boolean;
}

export default function DocumentUpload({
  onUpload,
  onOCRComplete,
  accept = "image/*,.pdf",
  maxSize = 10,
  multiple = false,
  dragAndDrop = true,
}: DocumentUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isProcessingOCR, setIsProcessingOCR] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;

    const fileArray = Array.from(files);
    const validFiles = fileArray.filter(file => {
      // Verificar tamanho
      if (file.size > maxSize * 1024 * 1024) {
        alert(`Arquivo ${file.name} excede o tamanho máximo de ${maxSize}MB`);
        return false;
      }
      return true;
    });

    if (validFiles.length > 0) {
      setUploadedFiles(prev => multiple ? [...prev, ...validFiles] : validFiles);
      validFiles.forEach(file => {
        onUpload(file);
        if (onOCRComplete) {
          processOCR();
        }
      });
    }
  };

  const processOCR = async () => {
    setIsProcessingOCR(true);
    
    try {
      // Simular processamento OCR
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock do resultado OCR
      const mockOCRText = `
        Nome: João Silva
        CPF: 123.456.789-00
        RG: 12.345.678-9
        Data de Nascimento: 15/03/1985
        Endereço: Rua das Flores, 123 - São Paulo/SP
        Telefone: (11) 99999-9999
        Email: joao.silva@email.com
      `;
      
      if (onOCRComplete) {
        onOCRComplete(mockOCRText);
      }
    } catch (error) {
      console.error('Erro no processamento OCR:', error);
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

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-4">
      {/* Área de Upload */}
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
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
            <h3 className="text-lg font-medium text-foreground">
              {dragAndDrop ? 'Arraste e solte arquivos aqui' : 'Selecione arquivos'}
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              ou clique para selecionar arquivos
            </p>
          </div>
          
          <div className="text-xs text-muted-foreground">
            Formatos aceitos: {accept} | Tamanho máximo: {maxSize}MB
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
            accept={accept}
            multiple={multiple}
            onChange={handleFileInputChange}
            className="hidden"
          />
        </div>
      </div>

      {/* Lista de Arquivos */}
      {uploadedFiles.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-medium text-foreground">Arquivos Enviados</h4>
          <div className="space-y-2">
            {uploadedFiles.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-muted rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">
                    {file.type.startsWith('image/') ? '🖼️' : '📄'}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                </div>
                
                                 <div className="flex items-center space-x-2">
                   {isProcessingOCR && (
                     <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                       <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                       <span>Processando OCR...</span>
                     </div>
                   )}
                   
                   <Button
                     variant="outline"
                     size="sm"
                     onClick={() => processOCR()}
                     disabled={isProcessingOCR}
                   >
                     🔍 OCR
                   </Button>
                   
                   <Button
                     variant="outline"
                     size="sm"
                     onClick={() => window.open(URL.createObjectURL(file), '_blank')}
                   >
                     👁️ Visualizar
                   </Button>
                   
                   <Button
                     variant="outline"
                     size="sm"
                     onClick={() => removeFile(index)}
                   >
                     🗑️ Remover
                   </Button>
                 </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Preview de Imagens */}
      {uploadedFiles.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-medium text-foreground">Preview</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {uploadedFiles.map((file, index) => (
              <div key={index} className="relative">
                {file.type.startsWith('image/') ? (
                  <img
                    src={URL.createObjectURL(file)}
                    alt={file.name}
                    className="w-full h-32 object-cover rounded-lg border border-border"
                  />
                ) : (
                  <div className="w-full h-32 bg-muted rounded-lg border border-border flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-2xl">📄</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {file.name.split('.').pop()?.toUpperCase()}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
                 </div>
       )}

       {/* Botões de Ação */}
       {uploadedFiles.length > 0 && (
         <div className="flex items-center justify-between pt-4 border-t border-border">
           <div className="text-sm text-muted-foreground">
             {uploadedFiles.length} arquivo(s) selecionado(s)
           </div>
           
           <div className="flex items-center space-x-2">
             <Button
               variant="outline"
               onClick={() => {
                 uploadedFiles.forEach(() => {
                   if (onOCRComplete) {
                     processOCR();
                   }
                 });
               }}
               disabled={isProcessingOCR}
             >
               🔍 Processar Todos (OCR)
             </Button>
             
             <Button
               variant="default"
               onClick={() => {
                 // Aqui você pode adicionar a lógica para salvar/enviar os arquivos
                 console.log('Arquivos para processar:', uploadedFiles);
                 alert(`${uploadedFiles.length} arquivo(s) processado(s) com sucesso!`);
               }}
             >
               ✅ Confirmar Upload
             </Button>
           </div>
         </div>
       )}
     </div>
   );
 } 