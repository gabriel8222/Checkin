export class RoleEntity {
  id: string;
  name: string;
  displayName: string;
  description?: string | null;
  permissions: string[];
  level?: number | null;
  department?: string | null;
  isActive: boolean;
  metadata?: any | null;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<RoleEntity>) {
    Object.assign(this, partial);
  }
}



