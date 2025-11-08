"use client";

import { useState, useEffect } from 'react';
import { RoomType } from '@/hooks/useRooms';

interface RoomTypeModalProps {
  roomType: RoomType | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (roomTypeData: any) => Promise<void>;
}

export default function RoomTypeModal({ roomType, isOpen, onClose, onSave }: RoomTypeModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    baseCapacity: 1,
    basePrice: 0,
    amenities: [] as string[],
    services: [] as string[],
    isActive: true,
  });
  const [loading, setLoading] = useState(false);
  const [newAmenity, setNewAmenity] = useState('');
  const [newService, setNewService] = useState('');

  const predefinedAmenities = [
    'Wi-Fi', 'TV', 'Ar condicionado', 'Banheiro privativo', 'Frigobar', 
    'Varanda', 'Sala de estar', 'Cofre', 'Telefone', 'Roupão', 
    'Chinelos', 'Produtos de banho', 'Secador de cabelo', 'Espelho',
    'Cortinas blackout', 'Cama king size', 'Cama queen size'
  ];

  const predefinedServices = [
    'Serviço de quarto', 'Lavanderia', 'Room service', 'Limpeza diária',
    'Troca de toalhas', 'Troca de roupa de cama', 'Serviço de concierge',
    'Serviço de valet', 'Serviço de babysitter', 'Serviço de transfer',
    'Serviço de spa', 'Serviço de academia', 'Serviço de piscina'
  ];

  useEffect(() => {
    if (roomType) {
      setFormData({
        name: roomType.name,
        description: roomType.description,
        baseCapacity: roomType.baseCapacity,
        basePrice: roomType.basePrice,
        amenities: roomType.amenities || [],
        services: roomType.services || [],
        isActive: roomType.isActive,
      });
    } else {
      setFormData({
        name: '',
        description: '',
        baseCapacity: 1,
        basePrice: 0,
        amenities: [],
        services: [],
        isActive: true,
      });
    }
  }, [roomType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSave({
        id: roomType?.id,
        ...formData,
      });
      onClose();
    } catch (error) {
      console.error('Erro ao salvar tipo de quarto:', error);
      alert('Erro ao salvar tipo de quarto');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : 
              type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const addAmenity = () => {
    if (newAmenity.trim() && !formData.amenities.includes(newAmenity.trim())) {
      setFormData(prev => ({
        ...prev,
        amenities: [...prev.amenities, newAmenity.trim()]
      }));
      setNewAmenity('');
    }
  };

  const removeAmenity = (amenity: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.filter(a => a !== amenity)
    }));
  };

  const addService = () => {
    if (newService.trim() && !formData.services.includes(newService.trim())) {
      setFormData(prev => ({
        ...prev,
        services: [...prev.services, newService.trim()]
      }));
      setNewService('');
    }
  };

  const removeService = (service: string) => {
    setFormData(prev => ({
      ...prev,
      services: prev.services.filter(s => s !== service)
    }));
  };

  const addPredefinedAmenity = (amenity: string) => {
    if (!formData.amenities.includes(amenity)) {
      setFormData(prev => ({
        ...prev,
        amenities: [...prev.amenities, amenity]
      }));
    }
  };

  const addPredefinedService = (service: string) => {
    if (!formData.services.includes(service)) {
      setFormData(prev => ({
        ...prev,
        services: [...prev.services, service]
      }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {roomType ? 'Editar Tipo de Quarto' : 'Novo Tipo de Quarto'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome do Tipo *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Ex: Standard, Deluxe, Suite"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Capacidade Base *
                </label>
                <input
                  type="number"
                  name="baseCapacity"
                  value={formData.baseCapacity}
                  onChange={handleInputChange}
                  min="1"
                  max="10"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Preço Base (R$) *
                </label>
                <input
                  type="number"
                  name="basePrice"
                  value={formData.basePrice}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label className="ml-2 block text-sm text-gray-700">
                  Tipo ativo
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Descrição
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Descrição do tipo de quarto"
              />
            </div>

            {/* Comodidades */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Comodidades
              </label>
              
              {/* Comodidades atuais */}
              <div className="flex flex-wrap gap-2 mb-3">
                {formData.amenities.map((amenity, index) => (
                  <span
                    key={index}
                    className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center gap-2"
                  >
                    {amenity}
                    <button
                      type="button"
                      onClick={() => removeAmenity(amenity)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </span>
                ))}
              </div>

              {/* Adicionar comodidade personalizada */}
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newAmenity}
                  onChange={(e) => setNewAmenity(e.target.value)}
                  placeholder="Adicionar comodidade personalizada"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={addAmenity}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Adicionar
                </button>
              </div>

              {/* Comodidades predefinidas */}
              <div>
                <p className="text-sm text-gray-600 mb-2">Comodidades predefinidas:</p>
                <div className="flex flex-wrap gap-2">
                  {predefinedAmenities.map((amenity) => (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() => addPredefinedAmenity(amenity)}
                      disabled={formData.amenities.includes(amenity)}
                      className={`px-3 py-1 rounded text-sm transition-colors ${
                        formData.amenities.includes(amenity)
                          ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {amenity}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Serviços */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Serviços
              </label>
              
              {/* Serviços atuais */}
              <div className="flex flex-wrap gap-2 mb-3">
                {formData.services.map((service, index) => (
                  <span
                    key={index}
                    className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm flex items-center gap-2"
                  >
                    {service}
                    <button
                      type="button"
                      onClick={() => removeService(service)}
                      className="text-green-600 hover:text-green-800"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </span>
                ))}
              </div>

              {/* Adicionar serviço personalizado */}
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newService}
                  onChange={(e) => setNewService(e.target.value)}
                  placeholder="Adicionar serviço personalizado"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={addService}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Adicionar
                </button>
              </div>

              {/* Serviços predefinidos */}
              <div>
                <p className="text-sm text-gray-600 mb-2">Serviços predefinidos:</p>
                <div className="flex flex-wrap gap-2">
                  {predefinedServices.map((service) => (
                    <button
                      key={service}
                      type="button"
                      onClick={() => addPredefinedService(service)}
                      disabled={formData.services.includes(service)}
                      className={`px-3 py-1 rounded text-sm transition-colors ${
                        formData.services.includes(service)
                          ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {service}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                disabled={loading}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50"
                disabled={loading}
              >
                {loading ? 'Salvando...' : (roomType ? 'Atualizar' : 'Criar')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
