import { Module } from '@nestjs/common';
import { ObservabilityService } from './observability.service';
import { ObservabilityController } from './observability.controller';

// MODULE = tells NestJS which files belong to "observability".
@Module({
    controllers: [ObservabilityController], // the GET /metrics address
    providers: [ObservabilityService], // make the counters (only once)
    exports: [ObservabilityService], // let other parts, like orders, use the same counters
})
export class ObservabilityModule { }