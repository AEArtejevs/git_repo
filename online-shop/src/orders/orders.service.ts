import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Order } from './order.entity';
import { ObservabilityService } from '../observability/observability.service';
@Injectable()
export class OrdersService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly observability: ObservabilityService, // the counters
    ) { }
    getAll() {
        return this.prisma.order.findMany({
            orderBy: { id: 'asc' },
            include: { user: true, items: { include: { product: true } } },
        });
    }

    getOne(id: number) {
        return this.prisma.order.findUnique({
            where: { id },
            include: { user: true, items: { include: { product: true } } },
        });
    }

    async create(order: Pick<Order, 'userId' | 'total' | 'items'>) {
        this.observability.ordersAttempted.inc(); // +1 "tried"
        const saved = await this.prisma.order.create({
            data: {
                userId: order.userId,
                total: order.total,
                items: {
                    create: order.items.map((item) => ({
                        productId: item.productId,
                        quantity: item.quantity,
                        price: item.price,
                    })),
                },
            },
            include: { user: true, items: { include: { product: true } } },
        });

        this.observability.ordersCreated.inc(); // +1 "saved" (only if saving worked)
        return saved;
    }

    update(id: number, order: Partial<Pick<Order, 'status' | 'total'>>) {
        return this.prisma.order.update({
            where: { id },
            data: order,
            include: { user: true, items: { include: { product: true } } },
        });
    }

    delete(id: number) {
        return this.prisma.order.delete({
            where: { id },
            include: { user: true, items: { include: { product: true } } },
        });
    }


}
