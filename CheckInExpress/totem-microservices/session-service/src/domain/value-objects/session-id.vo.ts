import { v4 as uuidv4 } from 'uuid';

export class SessionId {
  private readonly value: string;

  constructor(value?: string) {
    this.value = value || `SESSION_${uuidv4().replace(/-/g, '').toUpperCase()}`;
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
