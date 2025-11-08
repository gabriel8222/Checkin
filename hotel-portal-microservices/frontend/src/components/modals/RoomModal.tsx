"use client";

import { useState, useEffect } from 'react';
import { Room, RoomType } from '@/hooks/useRooms';

interface RoomModalProps {
  room: Room | null;
  roomTypes: RoomType[];
  isOpen: boolean;
  onClose: () => void;
  onSave: (roomData: any) => Promise<void>;
}

export default function RoomModal({ room, roomTypes, isOpen, onClose, onSave }: RoomModalProps) {
  const [formData, setFormData] = useState({
    number: '',
    type: '',
    capacity: 1,
    price: 0,
    description: '',
    amenities: [] as string[],
    isActive: true,
    keyCode: '',
    hotelId: '',
    roomTypeId: '',
  });
  const [loading, setLoading] = useState(false);
  const [newAmenity, setNewAmenity] = useState('');

  const predefinedAmenities = [
    'Wi-Fi', 'TV', 'Ar condicionado', 'Banheiro privativo', 'Frigobar', 
    'Varanda', 'Sala de estar', 'Cofre', 'Telefone', 'Roupão', 
    'Chinelos', 'Produtos de banho', 'Secador de cabelo', 'Espelho',
    'Cortinas blackout', 'Cama king size', 'Cama queen size'
  ];

  useEffect(() => {
    if (room) {
      setFormData({
        number: room.number,
        type: room.type,
        capacity: room.capacity,
        price: room.price,
        description: room.description || '',
        amenities: room.amenities || [],
        isActive: room.isActive,
        keyCode: room.keyCode || '',
        hotelId: room.hotelId || '',
        roomTypeId: room.roomTypeId || '',
      });
    } else {
      setFormData({
        number: '',
        type: '',
        capacity: 1,
        price: 0,
        description: '',
        amenities: [],
        isActive: true,
        keyCode: '',
        hotelId: '08683a06-0be8-4c04-8fbf-c3d15eee5286', // Hotel padrão
        roomTypeId: '',
      });
    }
  }, [room]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSave({
        id: room?.id,
        ...formData,
      });
      onClose();
    } catch (error) {
      console.error('Erro ao salvar quarto:', error);
      alert('Erro ao salvar quarto');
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

  const handleRoomTypeChange = (roomTypeId: string) => {
    const selectedRoomType = roomTypes.find(rt => rt.id === roomTypeId);
    if (selectedRoomType) {
      setFormData(prev => ({
        ...prev,
        roomTypeId: selectedRoomType.id,
        type: selectedRoomType.name,
        capacity: selectedRoomType.baseCapacity,
        price: selectedRoomType.basePrice,
        amenities: selectedRoomType.amenities,
      }));
    }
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

  const addPredefinedAmenity = (amenity: string) => {
    if (!formData.amenities.includes(amenity)) {
      setFormData(prev => ({
        ...prev,
        amenities: [...prev.amenities, amenity]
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
              {room ? 'Editar Quarto' : 'Novo Quarto'}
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Número do Quarto *
                </label>
                <input
                  type="text"
                  name="number"
                  value={formData.number}
                  onChange={handleInputChange}
                  placeholder="Ex: 101, 102, 201"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de Quarto *
                </label>
                <select
                  name="roomTypeId"
                  value={formData.roomTypeId}
                  onChange={(e) => handleRoomTypeChange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Selecione um tipo</option>
                  {roomTypes.map((roomType) => (
                    <option key={roomType.id} value={roomType.id}>
                      {roomType.name} - R$ {roomType.basePrice.toFixed(2)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Capacidade *
                </label>
                <input
                  type="number"
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleInputChange}
                  min="1"
                  max="10"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Preço (R$) *
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Código da Chave *
                </label>
                <input
                  type="text"
                  name="keyCode"
                  value={formData.keyCode}
                  onChange={handleInputChange}
                  placeholder="Ex: KEY-101-2024"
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
                  Quarto ativo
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
                placeholder="Descrição do quarto"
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
                {loading ? 'Salvando...' : (room ? 'Atualizar' : 'Criar')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
