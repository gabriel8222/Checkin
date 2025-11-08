import { EventEmitter2 } from '@nestjs/event-emitter';

export interface DomainEvent {
  eventName: string;
  occurredAt: Date;
  aggregateId: string;
  payload: any;
}

export abstract class AggregateRoot {
  private domainEvents: DomainEvent[] = [];
  private eventEmitter?: EventEmitter2;

  protected addDomainEvent(event: DomainEvent): void {
    this.domainEvents.push(event);
  }

  public getDomainEvents(): DomainEvent[] {
    return [...this.domainEvents];
  }

  public clearDomainEvents(): void {
    this.domainEvents = [];
  }

  public setEventEmitter(eventEmitter: EventEmitter2): void {
    this.eventEmitter = eventEmitter;
  }

  public async publishDomainEvents(): Promise<void> {
    if (!this.eventEmitter) {
      return;
    }

    for (const event of this.domainEvents) {
      await this.eventEmitter.emitAsync(event.eventName, event);
    }

    this.clearDomainEvents();
  }
}
