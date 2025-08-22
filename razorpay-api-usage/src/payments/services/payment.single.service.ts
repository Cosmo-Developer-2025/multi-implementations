import { Injectable } from '@nestjs/common';
import Razorpay from 'razorpay';
import { ConfigService } from '@nestjs/config';
import { Orders } from 'razorpay/dist/types/orders';
import { createHmac } from 'crypto';

@Injectable()
export class SinglePaymentService {
  constructor(private readonly configService: ConfigService) {}

  private getSecret(): string | undefined {
    return this.configService.get<string>('RAZORPAY_SECRET');
  }

  private getKey(): string | undefined {
    return this.configService.get<string>('RAZORPAY_KEY_ID');
  }

  private getRazorpayInstance(): Razorpay {
    const secret = this.getSecret();
    const keyId = this.getKey();
    return new Razorpay({
      key_id: keyId,
      key_secret: secret,
    });
  }

  async generateOrderDetails(
    amount: number,
  ): Promise<Orders.RazorpayOrder | boolean> {
    const instance: Razorpay = this.getRazorpayInstance();

    const options = {
      amount: amount, // (smallest currency unit)
      currency: 'INR',
      receipt: 'receipt_' + Math.random().toString(36).substring(7),
    };

    const order = await instance.orders.create(options);
    console.log(
      '[payment.single.service.SinglePaymentService.generateOrderDetails] OrderDetails: ',
      order,
    );

    if (!order) return false;

    return order;
  }

  verifyPayment(orderId: string, paymentId: string, signature: string) {
    try {
      const sign = orderId + '|' + paymentId;
      const expectedSign = createHmac('sha256', String(this.getSecret()))
        .update(sign.toString())
        .digest('hex');

      if (signature === expectedSign) {
        // Payment Verified
        console.log('[verifyPayment] Payment verified');
        return true;
      } else {
        console.log('[verifyPayment] Invalid payment signature');
        return false;
      }
    } catch (error) {
      if (error instanceof Error) {
        // This error goes upward and then unhandled
        return error.message;
      }
    }
  }
}
