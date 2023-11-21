import { Injectable } from "@nestjs/common";
import { TwilioService } from "@app/vendors/twilio";
import { PhoneDto } from "@app/dto/phone.dto";
import { VerificationInstance } from "twilio/lib/rest/verify/v2/service/verification";
import { VerifyOtpDto } from "@app/dto/verify-otp-dto";
import { VerificationCheckInstance } from "twilio/lib/rest/verify/v2/service/verificationCheck";

@Injectable()
export class MessagingService {
  constructor(private readonly twilioService: TwilioService) {}

  sendVerifyOtp(phoneDto: PhoneDto): Promise<VerificationInstance> {
    return this.twilioService.sendOtpVerification(phoneDto);
  }

  async verifyOtp(
    verifyOtpDto: VerifyOtpDto,
  ): Promise<VerificationCheckInstance> {
    return this.twilioService.verifyOtp(verifyOtpDto);
  }

  sendMessage(phoneDto: PhoneDto, message: string) {
    return this.twilioService.sendMessage(phoneDto, message);
  }
}
