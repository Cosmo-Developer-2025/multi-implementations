import {
  BadRequestException,
  Body,
  Controller,
  HttpException,
  InternalServerErrorException,
  Post,
} from '@nestjs/common';
import { OrderOptionsDto } from '../dto/get-orderId.dto';
import { SinglePaymentService } from '../services/payment.single.service';
import { PaymentDetailsDto } from '../dto/verify-payment.dto';

@Controller('payment')
export class PaymentRazorPayController {
  constructor(private readonly singlePaymentService: SinglePaymentService) {}

  @Post('create-order')
  async getOrderDetails(@Body() orderOptionsDto: OrderOptionsDto) {
    console.log('OrderOptions: ', orderOptionsDto);
    try {
      const order = await this.singlePaymentService.generateOrderDetails(
        Number(orderOptionsDto.amount),
      );

      // Return proper JSON response based on the result
      if (!order) {
        throw new InternalServerErrorException(
          'Failed to create Razorpay order',
        );
      }

      return {
        success: true,
        order,
      };
    } catch (error) {
      let errorMessage = 'An unexpected error occurred';

      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      }

      // Rethrow if it's already a NestJS HTTP exception
      if (error instanceof Error && 'getStatus' in error) {
        throw error;
      }

      throw new InternalServerErrorException(errorMessage);
    }
  }

  @Post('verify-payment')
  verifyPayment(@Body() paymentDetailsDto: PaymentDetailsDto) {
    try {
      const verify = this.singlePaymentService.verifyPayment(
        paymentDetailsDto.order_creation_id,
        paymentDetailsDto.razorpay_payment_id,
        paymentDetailsDto.razorpay_signature,
      );

      // Return proper json based on the result
      if (verify) {
        console.log(
          '[PaymentRazorPayController.verifyPayment] Sending Response: paymentVerify',
        );
        return { verify: true, message: 'Payment successfully verified' };
      }

      throw new BadRequestException('Invalid payment signature');
    } catch (error) {
      let errorMessage = 'An unexpected error occurred';

      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      }

      // Rethrow if it's already a NestJS HTTP exception
      if (error instanceof HttpException) {
        throw error;
      }

      throw new InternalServerErrorException(errorMessage);
    }
  }
}
