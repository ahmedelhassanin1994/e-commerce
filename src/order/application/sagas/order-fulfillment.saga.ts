import { Injectable } from '@nestjs/common';
import { Observable, map } from 'rxjs';
import { PaymentCompletedEvent } from '../../../payment/domain/events/payment-completed.event.js';
import { ConfirmOrderCommand } from '../use-cases/confirm-order/confirm-order.command.js';
import { ICommand, ofType, Saga } from '@nestjs/cqrs';

@Injectable()
export class OrderFulfillmentSaga {
  @Saga()
  paymentCompleted = (events$: Observable<any>): Observable<ICommand> => {
    return events$.pipe(
      ofType(PaymentCompletedEvent),
      map((event) => new ConfirmOrderCommand(event.orderId)),
    );
  };
}
