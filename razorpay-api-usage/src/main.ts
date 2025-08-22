import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable cross-origin resource sharing (cors)
  app.enableCors({
    origin: 'http://localhost:3000', // be specific about the origins in production
    credentials: true, // If sending cookies or auth headers
  });

  await app.listen(process.env.PORT ?? 3001);
}
bootstrap();
