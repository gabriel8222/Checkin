// Value Object para Hotel ID
export class HotelId {
  private readonly value: string;

  constructor(value: string) {
    if (!value || value.trim().length === 0) {
      throw new Error('Hotel ID cannot be empty');
    }

    if (value.length > 100) {
      throw new Error('Hotel ID is too long');
    }

    this.value = value.trim();
  }

  public toString(): string {
    return this.value;
  }

  public equals(other: HotelId): boolean {
    return this.value === other.value;
  }

  public static fromString(value: string): HotelId {
    return new HotelId(value);
  }
}

