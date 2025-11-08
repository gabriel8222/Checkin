export class GetSessionStatsQuery {
  constructor(
    public readonly sessionId: string,
    public readonly hotelId: string,
  ) {}
}
