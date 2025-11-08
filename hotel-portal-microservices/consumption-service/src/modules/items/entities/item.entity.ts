export class ItemEntity {
  id: string;
  categoryId: string;
  name: string;
  description?: string | null;
  unitPrice: number;
  currency: string;
  unit: string;
  isActive: boolean;
  sortOrder: number;
  metadata?: any | null;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<ItemEntity>) {
    Object.assign(this, partial);
  }
}



