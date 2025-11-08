export class CategoryEntity {
  id: string;
  name: string;
  displayName: string;
  description?: string | null;
  icon?: string | null;
  color?: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<CategoryEntity>) {
    Object.assign(this, partial);
  }
}



