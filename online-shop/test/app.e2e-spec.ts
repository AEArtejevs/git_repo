import 'dotenv/config';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

// INTEGRATION TESTS = start the whole app with a REAL database
// and send real HTTP requests to it.
// Needs: a running Postgres, migrations done and the seed data loaded.
describe('Shop (integration)', () => {
  let app: INestApplication<App>;

  // Start the app once before all tests, stop it after all tests
  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /products returns the 5 products from the seed', async () => {
    const response = await request(app.getHttpServer()).get('/products').expect(200);

    expect(response.body).toHaveLength(5);
    expect(response.body[0].name).toBe('Wireless Mouse');
  });

  it('GET /health says ok when the database answers', async () => {
    const response = await request(app.getHttpServer()).get('/health').expect(200);

    expect(response.body).toEqual({ status: 'ok' });
  });

  it('POST /orders saves an order in the database', async () => {
    // Create an order for Anna (user 1): 1 mouse
    const created = await request(app.getHttpServer())
      .post('/orders')
      .send({ userId: 1, total: 1999, items: [{ productId: 1, quantity: 1, price: 1999 }] })
      .expect(201);

    // Read it back from the database
    const loaded = await request(app.getHttpServer()).get(`/orders/${created.body.id}`).expect(200);

    expect(loaded.body.user.name).toBe('Anna Berzina');
    expect(loaded.body.items[0].product.name).toBe('Wireless Mouse');
  });

  it('GET /metrics counts the saved order and the failed one', async () => {
    // User 999 does not exist, so the database refuses this order
    await request(app.getHttpServer())
      .post('/orders')
      .send({ userId: 999, total: 1999, items: [{ productId: 1, quantity: 1, price: 1999 }] })
      .expect(500);

    const metrics = await request(app.getHttpServer()).get('/metrics').expect(200);

    // 2 attempts in this app run (the order above + the one from the test before), 1 saved
    expect(metrics.text).toContain('orders_attempted_total 2');
    expect(metrics.text).toContain('orders_created_total 1');
  });
});
