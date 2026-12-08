import { ConsoleLogger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import 'dotenv/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: new ConsoleLogger({ json: true }), // every log line is JSON, so tools can search and count it
  });
  app.enableShutdownHooks();
  app.enableCors({ origin: process.env.FRONTEND_URL ?? 'http://localhost:5173' }); // let the frontend (another port) call this API
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
