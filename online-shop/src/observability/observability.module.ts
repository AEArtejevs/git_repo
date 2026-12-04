import { Module } from '@nestjs/common';
import { ObservabilityService } from './observability.service';

// MODULE = tells NestJS which files belong to "observability".
@Module({
    providers: [ObservabilityService], // make the counters (only once)
    exports: [ObservabilityService], // let other parts, like orders, use the same counters
})
export class ObservabilityModule { }