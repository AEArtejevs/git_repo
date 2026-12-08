import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Order } from './order.entity';
import { ObservabilityService } from '../observability/observability.service';
@Injectable()
export class OrdersService {
    private readonly logger = new Logger(OrdersService.name); // writes lines to the app's log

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

    async getOne(id: number) {
        const order = await this.prisma.order.findUnique({
            where: { id },
            include: { user: true, items: { include: { product: true } } },
        });
        if (!order) {
            throw new NotFoundException(`order ${id} not found`); // answers with 404
        }
        return order;
    }

    async create(order: Pick<Order, 'userId' | 'items'>) {
        this.observability.ordersAttempted.inc(); // count every attempt to create an order

        // Read the real prices from the database, never trust prices sent by the website
        const products = await this.prisma.product.findMany({
            where: { id: { in: order.items.map((item) => item.productId) } },
        });
        const items = order.items.map((item) => {
            const product = products.find((p) => p.id === item.productId);
            if (!product) {
                throw new BadRequestException(`product ${item.productId} not found`); // answers with 400
            }
            if (item.quantity > product.stock) {
                throw new BadRequestException(`not enough stock for product ${item.productId}`); // answers with 400
            }
            return { productId: item.productId, quantity: item.quantity, price: product.price };
        });
        const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0); // add up price × quantity

        // Lower the stock of every product that was bought
        const lowerStock = items.map((item) =>
            this.prisma.product.update({
                where: { id: item.productId },
                data: { stock: { decrement: item.quantity } }, // stock = stock - quantity
            }),
        );

        // Save the order and lower the stock in one go: either everything is saved or nothing is
        const [saved] = await this.prisma.$transaction([
            this.prisma.order.create({
                data: {
                    userId: order.userId,
                    total,
                    items: { create: items },
                },
                include: { user: true, items: { include: { product: true } } },
            }),
            ...lowerStock,
        ]).catch((error: unknown) => {
            // Saving failed: write one log line that says which user and why
            this.logger.error({
                event: 'order_create_failed',
                userId: order.userId,
                reason: error instanceof Error ? error.message : 'unknown error',
            });
            throw error; // give the error back, so the request still fails
        });

        this.observability.ordersCreated.inc(); // count the order only if saving worked
        return saved;
    }

    async update(id: number, order: Pick<Order, 'status'>) {
        await this.getOne(id); // 404 if the order does not exist
        return this.prisma.order.update({
            where: { id },
            data: { status: order.status }, // only the status can change, the total stays as saved
            include: { user: true, items: { include: { product: true } } },
        });
    }

    async delete(id: number) {
        await this.getOne(id); // 404 if the order does not exist
        return this.prisma.order.delete({
            where: { id },
            include: { user: true, items: { include: { product: true } } },
        });
    }


}
