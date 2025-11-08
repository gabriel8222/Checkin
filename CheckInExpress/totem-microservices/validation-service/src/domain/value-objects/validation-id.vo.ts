import { v4 as uuidv4 } from 'uuid';

export class ValidationId {
  private readonly value: string;

  constructor(value?: string) {
    this.value = value || `VALIDATION_${uuidv4().replace(/-/g, '').toUpperCase()}`;
  }

  public toString(): string {
    return this.value;
  }

  public equals(other: ValidationId): boolean {
    return this.value === other.value;
  }

  public static fromString(value: string): ValidationId {
    return new ValidationId(value);
  }
}
