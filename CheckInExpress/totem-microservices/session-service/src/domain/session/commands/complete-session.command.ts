export class CompleteSessionCommand {
  constructor(
    public readonly sessionId: string,
    public readonly hotelId: string,
  ) {}
}
