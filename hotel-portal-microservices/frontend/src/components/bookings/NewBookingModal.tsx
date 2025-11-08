"use client";

import { useState } from 'react';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import DocumentUploadModal from '@/components/upload/DocumentUploadModal';
import { type ExtractedData } from '@/services/ocrService';

interface NewBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (bookingData: BookingData) => void;
}

interface BookingData {
  guestName: string;
  email: string;
  phone: string;
  cpf: string;
  rg: string;
  dateOfBirth: string;
  address: string;
  roomNumber: string;
  checkIn: string;
  checkOut: string;
  totalPrice: number;
  notes: string;
  documents: File[];
}

export default function NewBookingModal({ isOpen, onClose, onSubmit }: NewBookingModalProps) {
  const [showDocumentUpload, setShowDocumentUpload] = useState(false);
  const [bookingData, setBookingData] = useState<BookingData>({
    guestName: '',
    email: '',
    phone: '',
    cpf: '',
    rg: '',
    dateOfBirth: '',
    address: '',
    roomNumber: '',
    checkIn: '',
    checkOut: '',
    totalPrice: 0,
    notes: '',
    documents: [],
  });

  if (!isOpen) return null;

  const handleInputChange = (field: keyof BookingData, value: string | number) => {
    setBookingData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleOCRComplete = (extractedData: ExtractedData) => {
    setBookingData(prev => ({
      ...prev,
      guestName: extractedData.nome || prev.guestName,
      email: extractedData.email || prev.email,
      phone: extractedData.telefone || prev.phone,
      cpf: extractedData.cpf || prev.cpf,
      rg: extractedData.rg || prev.rg,
      dateOfBirth: extractedData.dataNascimento || prev.dateOfBirth,
      address: extractedData.endereco || prev.address,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(bookingData);
    onClose();
  };

  const calculateTotalPrice = () => {
    if (!bookingData.checkIn || !bookingData.checkOut) return 0;
    
    const checkIn = new Date(bookingData.checkIn);
    const checkOut = new Date(bookingData.checkOut);
    const days = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    
    // Preço base por dia (pode ser ajustado)
    const basePrice = 150;
    return days * basePrice;
  };

  const handleDateChange = (field: 'checkIn' | 'checkOut', value: string) => {
    handleInputChange(field, value);
    
    // Calcular preço total automaticamente
    if (field === 'checkOut' && bookingData.checkIn && value) {
      const checkIn = new Date(bookingData.checkIn);
      const checkOut = new Date(value);
      const days = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
      const basePrice = 150;
      handleInputChange('totalPrice', days * basePrice);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-card border border-border rounded-lg w-full max-w-4xl h-[90vh] mx-4 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <h2 className="text-2xl font-bold text-foreground">Nova Reserva</h2>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                onClick={() => setShowDocumentUpload(true)}
                className="flex items-center space-x-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>Upload Documentos</span>
              </Button>
              <Button variant="outline" onClick={onClose} className="p-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </Button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Informações do Hóspede */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-foreground">Informações do Hóspede</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Nome Completo *
                    </label>
                    <Input
                      type="text"
                      value={bookingData.guestName}
                      onChange={(e) => handleInputChange('guestName', e.target.value)}
                      required
                      placeholder="Nome do hóspede"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Email *
                    </label>
                    <Input
                      type="email"
                      value={bookingData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      required
                      placeholder="email@exemplo.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Telefone *
                    </label>
                    <Input
                      type="tel"
                      value={bookingData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      required
                      placeholder="(11) 99999-9999"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      CPF *
                    </label>
                    <Input
                      type="text"
                      value={bookingData.cpf}
                      onChange={(e) => handleInputChange('cpf', e.target.value)}
                      required
                      placeholder="123.456.789-00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      RG
                    </label>
                    <Input
                      type="text"
                      value={bookingData.rg}
                      onChange={(e) => handleInputChange('rg', e.target.value)}
                      placeholder="12.345.678-9"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Data de Nascimento
                    </label>
                    <Input
                      type="date"
                      value={bookingData.dateOfBirth}
                      onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Endereço
                    </label>
                    <Input
                      type="text"
                      value={bookingData.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      placeholder="Rua, número, cidade - estado"
                    />
                  </div>
                </div>
              </div>

              {/* Informações da Reserva */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-foreground">Informações da Reserva</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Número do Quarto *
                    </label>
                    <Input
                      type="text"
                      value={bookingData.roomNumber}
                      onChange={(e) => handleInputChange('roomNumber', e.target.value)}
                      required
                      placeholder="101"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Check-in *
                    </label>
                    <Input
                      type="date"
                      value={bookingData.checkIn}
                      onChange={(e) => handleDateChange('checkIn', e.target.value)}
                      required
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Check-out *
                    </label>
                    <Input
                      type="date"
                      value={bookingData.checkOut}
                      onChange={(e) => handleDateChange('checkOut', e.target.value)}
                      required
                      min={bookingData.checkIn || new Date().toISOString().split('T')[0]}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Preço Total (R$)
                    </label>
                    <Input
                      type="number"
                      value={bookingData.totalPrice}
                      onChange={(e) => handleInputChange('totalPrice', parseFloat(e.target.value) || 0)}
                      placeholder="0.00"
                      step="0.01"
                      min="0"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Observações
                  </label>
                  <textarea
                    value={bookingData.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                    rows={3}
                    placeholder="Observações sobre a reserva..."
                  />
                </div>
              </div>

              {/* Documentos */}
              {bookingData.documents.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-foreground">Documentos Anexados</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {bookingData.documents.map((doc, index) => (
                      <div key={index} className="p-3 bg-muted rounded-lg">
                        <div className="text-center">
                          <div className="text-2xl mb-2">📄</div>
                          <p className="text-xs text-muted-foreground truncate">
                            {doc.name}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between p-6 border-t border-border">
            <div className="text-sm text-muted-foreground">
              * Campos obrigatórios
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button onClick={handleSubmit}>
                Criar Reserva
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Document Upload Modal */}
      <DocumentUploadModal
        isOpen={showDocumentUpload}
        onClose={() => setShowDocumentUpload(false)}
        onOCRComplete={handleOCRComplete}
      />
    </>
  );
} 