export class GuestProfileEntity {
  id: string;
  guestId: string;
  bio?: string | null;
  interests: string[];
  dietaryRestrictions: string[];
  accessibilityNeeds: string[];
  specialRequests?: string | null;
  socialMedia?: any;
  preferences?: any;
  metadata?: any;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  guest?: any;

  constructor(partial: Partial<GuestProfileEntity>) {
    Object.assign(this, partial);
  }
}



