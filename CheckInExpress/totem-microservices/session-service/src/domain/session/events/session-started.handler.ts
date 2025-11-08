import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { DomainEvent } from '../../entities/base.entity';

@EventsHandler()
export class SessionStartedHandler implements IEventHandler<DomainEvent> {
  private readonly logger = new Logger(SessionStartedHandler.name);

  handle(event: DomainEvent) {
    if (event.eventName === 'session.started') {
      this.logger.log(`Session started: ${event.aggregateId}`);
      
      // Here you could publish to external systems
      // or trigger other domain events
    }
  }
}
