export class SessionId {
  private readonly value: string;

  constructor(value: string) {
    if (!value || value.trim().length === 0) {
      throw new Error('SessionId cannot be empty');
    }
    this.value = value.trim();
  }

  public toString(): string {
    return this.value;
  }

  public equals(other: SessionId): boolean {
    return this.value === other.value;
  }

  public static fromString(value: string): SessionId {
    return new SessionId(value);
  }
}
