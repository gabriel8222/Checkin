export class UserEntity {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  hotelId?: string | null;
  role: string;
  department?: string | null;
  position?: string | null;
  isActive: boolean;
  permissions: string[];
  metadata?: any | null;
  lastLogin?: Date | null;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<UserEntity>) {
    Object.assign(this, partial);
  }
}



