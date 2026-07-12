// src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: '*', // fine for now — Expo Go doesn't have a fixed origin to lock this to yet
  });

  const port = process.env.PORT || 8080;
  await app.listen(port);
  console.log(`ResumeIQ server running on port ${port}`);
}
bootstrap();