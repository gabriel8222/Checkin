export class BookingEntity {
  id: string;
  hotelId: string;
  roomId: string;
  guestId: string;
  checkIn: Date;
  checkOut: Date;
  adults: number;
  children: number;
  status: BookingStatus;
  totalAmount: number;
  currency: string;
  notes?: string | null;
  idempotencyKey?: string | null;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<BookingEntity>) {
    Object.assign(this, partial);
  }

  // Business logic methods
  isActive(): boolean {
    return ['pending', 'confirmed', 'checked-in'].includes(this.status);
  }

  canBeCancelled(): boolean {
    return ['pending', 'confirmed'].includes(this.status);
  }

  canCheckIn(): boolean {
    return this.status === 'confirmed' && new Date() >= this.checkIn;
  }

  canCheckOut(): boolean {
    return this.status === 'checked-in';
  }

  getDurationInDays(): number {
    const diffTime = Math.abs(this.checkOut.getTime() - this.checkIn.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  isOverdue(): boolean {
    return this.status === 'checked-in' && new Date() > this.checkOut;
  }

  getTotalGuests(): number {
    return this.adults + this.children;
  }
}

export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CHECKED_IN = 'checked-in',
  CHECKED_OUT = 'checked-out',
  CANCELLED = 'cancelled',
}
