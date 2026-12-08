import { BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { OrdersService } from './orders.service';
import { PrismaService } from '../prisma/prisma.service';
import { ObservabilityService } from '../observability/observability.service';

describe('OrdersService', () => {
  let service: OrdersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [OrdersService, ObservabilityService, { provide: PrismaService, useValue: {} }], // { provide: PrismaService, useValue: {} } means: “when someone asks for PrismaService, give them this empty object {}.” The test only checks that the service exists, so it never touches the database.
    }).compile();

    service = module.get<OrdersService>(OrdersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // COUNTERS ===============================================================================

  it('create counts the attempt and the saved order', async () => {
    // Arrange: a fake database that saves the order
    const fakePrisma = { $transaction: async (steps: unknown[]) => Promise.all(steps), product: { findMany: async () => [] }, order: { create: async () => ({ id: 1 }) } };
    const counters = new ObservabilityService(); // new counters, start at 0
    const service = new OrdersService(fakePrisma as unknown as PrismaService, counters);

    // Act
    await service.create({ userId: 1, items: [] });

    // Assert
    expect((await counters.ordersAttempted.get()).values[0].value).toBe(1);
    expect((await counters.ordersCreated.get()).values[0].value).toBe(1);
  });

  it('create counts only the attempt when saving fails', async () => {
    // Arrange: a fake database that breaks
    const fakePrisma = { $transaction: async (steps: unknown[]) => Promise.all(steps), product: { findMany: async () => [] }, order: { create: async () => { throw new Error('database down'); } } };
    const counters = new ObservabilityService();
    const service = new OrdersService(fakePrisma as unknown as PrismaService, counters);

    // Act: create must fail
    await expect(service.create({ userId: 1, items: [] })).rejects.toThrow('database down');

    // Assert: the attempt is counted, the saved order is not
    expect((await counters.ordersAttempted.get()).values[0].value).toBe(1);
    expect((await counters.ordersCreated.get()).values[0].value).toBe(0);
  });

  // LOGS ===================================================================================

  it('create writes an order_create_failed log line when saving fails', async () => {
    // Arrange: a fake database that breaks, and a spy that catches log lines
    const fakePrisma = { $transaction: async (steps: unknown[]) => Promise.all(steps), product: { findMany: async () => [] }, order: { create: async () => { throw new Error('database down'); } } };
    const service = new OrdersService(fakePrisma as unknown as PrismaService, new ObservabilityService());
    const logSpy = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined); // catch the line instead of printing it

    // Act
    await expect(service.create({ userId: 7, items: [] })).rejects.toThrow('database down');

    // Assert: one log line with the event name, the user and the reason
    expect(logSpy).toHaveBeenCalledWith({ event: 'order_create_failed', userId: 7, reason: 'database down' });
    logSpy.mockRestore(); // put the normal logger back
  });

  // 404 ====================================================================================

  it('getOne throws NotFound when the order does not exist', async () => {
    // Arrange: a fake database that finds nothing
    const fakePrisma = { order: { findUnique: async () => null } };
    const service = new OrdersService(fakePrisma as unknown as PrismaService, new ObservabilityService());

    // Act + Assert: asking for order 99 must fail with "not found"
    await expect(service.getOne(99)).rejects.toThrow(NotFoundException);
  });

  it('update throws NotFound when the order does not exist', async () => {
    // Arrange: a fake database that finds nothing
    const fakePrisma = { order: { findUnique: async () => null } };
    const service = new OrdersService(fakePrisma as unknown as PrismaService, new ObservabilityService());

    // Act + Assert: changing order 99 must fail with "not found"
    await expect(service.update(99, { status: 'PAID' })).rejects.toThrow(NotFoundException);
  });

  it('delete throws NotFound when the order does not exist', async () => {
    // Arrange: a fake database that finds nothing
    const fakePrisma = { order: { findUnique: async () => null } };
    const service = new OrdersService(fakePrisma as unknown as PrismaService, new ObservabilityService());

    // Act + Assert: deleting order 99 must fail with "not found"
    await expect(service.delete(99)).rejects.toThrow(NotFoundException);
  });

  // PRICES =================================================================================

  it('create uses the database price, not the price the website sent', async () => {
    // Arrange: the database says product 1 costs 500; the fake create gives back what it would save
    const fakePrisma = {
      $transaction: async (steps: unknown[]) => Promise.all(steps),
      product: { findMany: async () => [{ id: 1, price: 500, stock: 10 }], update: async () => ({}) },
      order: { create: async (args: { data: unknown }) => args.data },
    };
    const service = new OrdersService(fakePrisma as unknown as PrismaService, new ObservabilityService());

    // Act: the website tries to pay 1 cent each for 2 pieces
    const saved = await service.create({ userId: 1, items: [{ id: 0, orderId: 0, productId: 1, quantity: 2, price: 1 }] });

    // Assert: 2 × 500 = 1000
    expect(saved).toMatchObject({ total: 1000, items: { create: [{ productId: 1, quantity: 2, price: 500 }] } });
  });

  it('create throws BadRequest when a product does not exist', async () => {
    // Arrange: a fake database with no products
    const fakePrisma = { product: { findMany: async () => [] } };
    const service = new OrdersService(fakePrisma as unknown as PrismaService, new ObservabilityService());

    // Act + Assert: ordering product 99 must fail with 400
    await expect(service.create({ userId: 1, items: [{ id: 0, orderId: 0, productId: 99, quantity: 1, price: 1 }] })).rejects.toThrow(BadRequestException);
  });

  // STOCK ==================================================================================

  it('create throws BadRequest when there is not enough stock', async () => {
    // Arrange: only 1 piece left
    const fakePrisma = { product: { findMany: async () => [{ id: 1, price: 500, stock: 1 }] } };
    const service = new OrdersService(fakePrisma as unknown as PrismaService, new ObservabilityService());

    // Act + Assert: buying 2 must fail with 400
    await expect(service.create({ userId: 1, items: [{ id: 0, orderId: 0, productId: 1, quantity: 2, price: 500 }] })).rejects.toThrow(BadRequestException);
  });

  it('create lowers the stock by the amount bought', async () => {
    // Arrange: a spy that remembers how the stock was changed
    const updateStock = jest.fn(async () => ({}));
    const fakePrisma = {
      $transaction: async (steps: unknown[]) => Promise.all(steps),
      product: { findMany: async () => [{ id: 1, price: 500, stock: 10 }], update: updateStock },
      order: { create: async () => ({ id: 1 }) },
    };
    const service = new OrdersService(fakePrisma as unknown as PrismaService, new ObservabilityService());

    // Act: buy 3
    await service.create({ userId: 1, items: [{ id: 0, orderId: 0, productId: 1, quantity: 3, price: 500 }] });

    // Assert: product 1 stock went down by 3
    expect(updateStock).toHaveBeenCalledWith({ where: { id: 1 }, data: { stock: { decrement: 3 } } });
  });

  // UPDATE =================================================================================

  it('update changes only the status, never the total', async () => {
    // Arrange: an order that exists, and a spy that remembers what was saved
    const updateOrder = jest.fn(async () => ({}));
    const fakePrisma = { order: { findUnique: async () => ({ id: 1 }), update: updateOrder } };
    const service = new OrdersService(fakePrisma as unknown as PrismaService, new ObservabilityService());

    // Act: someone tries to also set the total to 1 cent
    const body = { status: 'PAID' as const, total: 1 };
    await service.update(1, body);

    // Assert: only the status was saved
    expect(updateOrder).toHaveBeenCalledWith(expect.objectContaining({ data: { status: 'PAID' } }));
  });
});
