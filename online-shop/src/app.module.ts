import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProductsModule } from './products/products.module';
import { UsersModule } from './users/users.module';
import { OrdersModule } from './orders/orders.module';
import { ObservabilityModule } from './observability/observability.module';
import { PrismaService } from './prisma/prisma.service';

@Module({
  imports: [ProductsModule, UsersModule, OrdersModule,ObservabilityModule], // ObservabilityModule = counters + GET /metrics
  controllers: [AppController],
  providers: [AppService, PrismaService], // PrismaService = the database connection for /health
})
export class AppModule {}
