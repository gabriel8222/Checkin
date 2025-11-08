import { v4 as uuidv4 } from 'uuid';

export class FacialValidationId {
  private readonly value: string;

  constructor(value?: string) {
    this.value = value || `FACIAL_${uuidv4().replace(/-/g, '').toUpperCase()}`;
  }

  public toString(): string {
    return this.value;
  }

  public equals(other: FacialValidationId): boolean {
    return this.value === other.value;
  }

  public static fromString(value: string): FacialValidationId {
    return new FacialValidationId(value);
  }
}
