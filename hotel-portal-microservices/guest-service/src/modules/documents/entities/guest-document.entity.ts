import { DocumentType } from '@prisma/client';

export class GuestDocumentEntity {
  id: string;
  guestId: string;
  type: DocumentType;
  number: string;
  issuingCountry: string;
  issuingDate?: Date | null;
  expiryDate?: Date | null;
  isVerified: boolean;
  verifiedAt?: Date | null;
  filePath?: string | null;
  metadata?: any;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  guest?: any;

  constructor(partial: Partial<GuestDocumentEntity>) {
    Object.assign(this, partial);
  }

  get isExpired(): boolean {
    if (!this.expiryDate) return false;
    return new Date() > this.expiryDate;
  }

  get isExpiringSoon(): boolean {
    if (!this.expiryDate) return false;
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return this.expiryDate <= thirtyDaysFromNow && this.expiryDate > new Date();
  }

  get daysUntilExpiry(): number | null {
    if (!this.expiryDate) return null;
    const today = new Date();
    const timeDiff = this.expiryDate.getTime() - today.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  }

  get status(): 'valid' | 'expired' | 'expiring_soon' {
    if (this.isExpired) return 'expired';
    if (this.isExpiringSoon) return 'expiring_soon';
    return 'valid';
  }
}



