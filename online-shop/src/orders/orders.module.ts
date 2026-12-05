import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { PrismaService } from '../prisma/prisma.service';
import { ObservabilityModule } from '../observability/observability.module';
@Module({
  imports: [ObservabilityModule], // use the shared counters
  controllers: [OrdersController],
  providers: [OrdersService, PrismaService],
})
export class OrdersModule { }
