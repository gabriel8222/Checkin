export class HotelEntity {
  id: string;
  name: string;
  cnpj: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  email: string;
  description?: string | null;
  website?: string | null;
  amenities: string[];
  rating?: number | null;
  config?: any | null;
  isActive: boolean;
  metadata?: any | null;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<HotelEntity>) {
    Object.assign(this, partial);
  }
}



