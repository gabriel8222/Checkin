export class ReservationCode {
  private readonly value: string;

  constructor(value: string) {
    if (!value || value.trim().length === 0) {
      throw new Error('ReservationCode cannot be empty');
    }
    
    // Validate format (should be like RES123456)
    const reservationCodeRegex = /^RES\d{6,}$/;
    if (!reservationCodeRegex.test(value.trim())) {
      throw new Error('Invalid reservation code format');
    }
    
    this.value = value.trim().toUpperCase();
  }

  public toString(): string {
    return this.value;
  }

  public equals(other: ReservationCode): boolean {
    return this.value === other.value;
  }

  public static fromString(value: string): ReservationCode {
    return new ReservationCode(value);
  }
}
