import { Controller, Get, Header } from '@nestjs/common';
import { ObservabilityService } from './observability.service';

// GET /metrics -> shows all counters as plain text.
// Prometheus (a monitoring program) reads this page every few seconds.
@Controller('metrics')
export class ObservabilityController {
    constructor(private readonly observability: ObservabilityService) { }

    @Get()
    @Header('Content-Type', 'text/plain; version=0.0.4; charset=utf-8') // the text format Prometheus expects
    getMetrics() {
        return this.observability.registry.metrics(); // turns the counters into text
    }
}