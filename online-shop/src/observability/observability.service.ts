import { Injectable } from '@nestjs/common';
import { Counter, Registry } from '@prometheus-io/client';

// OBSERVABILITY = watching what the shop does while it runs.
// This file holds the counters. They start at 0.
@Injectable()
export class ObservabilityService {
    // The list that holds all our counters
    readonly registry = new Registry();

    // +1 every time someone tries to create an order
    readonly ordersAttempted = new Counter({
        name: 'orders_attempted_total',
        help: 'Order create attempts',
        registers: [this.registry],
    });

    // +1 every time an order is really saved
    readonly ordersCreated = new Counter({
        name: 'orders_created_total',
        help: 'Orders saved successfully',
        registers: [this.registry],
    });
}