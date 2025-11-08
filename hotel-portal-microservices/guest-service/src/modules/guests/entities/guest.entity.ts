import { Gender } from '@prisma/client';

export class GuestEntity {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  phone?: string | null;
  dateOfBirth?: Date | null;
  gender?: Gender | null;
  nationality?: string | null;
  language: string;
  timezone: string;
  isActive: boolean;
  isVerified: boolean;
  verifiedAt?: Date | null;
  lastLoginAt?: Date | null;
  profileImage?: string | null;
  metadata?: any;
  idempotencyKey?: string | null;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  profile?: any;
  documents?: any[];
  preferences?: any[];
  addresses?: any[];
  emergencyContacts?: any[];
  loyaltyProgram?: any;
  checkIns?: any[];
  checkOuts?: any[];
  reviews?: any[];
  feedback?: any[];

  constructor(partial: Partial<GuestEntity>) {
    Object.assign(this, partial);
  }

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  get isComplete(): boolean {
    return !!(
      this.firstName &&
      this.lastName &&
      this.email &&
      this.phone &&
      this.dateOfBirth
    );
  }

  get age(): number | null {
    if (!this.dateOfBirth) return null;
    const today = new Date();
    const birthDate = new Date(this.dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  }
}



