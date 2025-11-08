import { ConsumptionStatus } from '@prisma/client';

export class ConsumptionEntity {
  id: string;
  bookingId: string;
  hotelId: string;
  guestId: string;
  itemId?: string | null;
  categoryId: string;
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  currency: string;
  status: ConsumptionStatus;
  consumedAt: Date;
  registeredBy?: string | null;
  notes?: string | null;
  metadata?: any | null;
  idempotencyKey?: string | null;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<ConsumptionEntity>) {
    Object.assign(this, partial);
  }
}
