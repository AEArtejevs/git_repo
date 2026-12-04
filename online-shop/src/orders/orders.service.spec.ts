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
  
});
