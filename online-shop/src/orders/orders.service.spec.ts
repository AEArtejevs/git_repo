import { Logger, NotFoundException } from '@nestjs/common';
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
    const fakePrisma = { order: { create: async () => ({ id: 1 }) } };
    const counters = new ObservabilityService(); // new counters, start at 0
    const service = new OrdersService(fakePrisma as unknown as PrismaService, counters);

    // Act
    await service.create({ userId: 1, total: 1000, items: [] });

    // Assert
    expect((await counters.ordersAttempted.get()).values[0].value).toBe(1);
    expect((await counters.ordersCreated.get()).values[0].value).toBe(1);
  });

  it('create counts only the attempt when saving fails', async () => {
    // Arrange: a fake database that breaks
    const fakePrisma = { order: { create: async () => { throw new Error('database down'); } } };
    const counters = new ObservabilityService();
    const service = new OrdersService(fakePrisma as unknown as PrismaService, counters);

    // Act: create must fail
    await expect(service.create({ userId: 1, total: 1000, items: [] })).rejects.toThrow('database down');

    // Assert: the attempt is counted, the saved order is not
    expect((await counters.ordersAttempted.get()).values[0].value).toBe(1);
    expect((await counters.ordersCreated.get()).values[0].value).toBe(0);
  });

  // LOGS ===================================================================================

  it('create writes an order_create_failed log line when saving fails', async () => {
    // Arrange: a fake database that breaks, and a spy that catches log lines
    const fakePrisma = { order: { create: async () => { throw new Error('database down'); } } };
    const service = new OrdersService(fakePrisma as unknown as PrismaService, new ObservabilityService());
    const logSpy = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined); // catch the line instead of printing it

    // Act
    await expect(service.create({ userId: 7, total: 1000, items: [] })).rejects.toThrow('database down');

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
});
