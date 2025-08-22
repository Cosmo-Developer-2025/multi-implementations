import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { PaymentRazorPayController } from './payments/controllers/payment.controller';
import { SinglePaymentService } from './payments/services/payment.single.service';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true })],
  controllers: [AppController, PaymentRazorPayController],
  providers: [AppService, SinglePaymentService],
})
export class AppModule {}
