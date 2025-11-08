export class CancelSessionCommand {
  constructor(
    public readonly sessionId: string,
    public readonly hotelId: string,
  ) {}
}
