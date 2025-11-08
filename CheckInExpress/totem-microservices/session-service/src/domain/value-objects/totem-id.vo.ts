export class TotemId {
  private readonly value: string;

  constructor(value: string) {
    if (!value || value.trim().length === 0) {
      throw new Error('TotemId cannot be empty');
    }
    this.value = value.trim().toUpperCase();
  }

  public toString(): string {
    return this.value;
  }

  public equals(other: TotemId): boolean {
    return this.value === other.value;
  }

  public static fromString(value: string): TotemId {
    return new TotemId(value);
  }
}
