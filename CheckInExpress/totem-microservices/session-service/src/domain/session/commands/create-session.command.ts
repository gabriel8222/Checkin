import { OperationType } from '../../enums';

export class CreateSessionCommand {
  constructor(
    public readonly hotelId: string,
    public readonly totemId: string,
    public readonly operationType: OperationType,
    public readonly sessionTimeoutMinutes?: number,
  ) {}
}
