import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { DomainEvent } from '../../entities/base.entity';

@EventsHandler()
export class SessionCompletedHandler implements IEventHandler<DomainEvent> {
  private readonly logger = new Logger(SessionCompletedHandler.name);

  handle(event: DomainEvent) {
    if (event.eventName === 'session.checkin.completed' || 
        event.eventName === 'session.checkout.completed') {
      this.logger.log(`Session completed: ${event.aggregateId} - ${event.eventName}`);
      
      // Here you could publish to external systems
      // or trigger other domain events
    }
  }
}
