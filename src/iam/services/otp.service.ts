import { Injectable } from "@nestjs/common";
import { VerificationInstance } from "twilio/lib/rest/verify/v2/service/verification";
import { VerificationCheckInstance } from "twilio/lib/rest/verify/v2/service/verificationCheck";
import { PhoneDto } from "@app/dto/phone.dto";
import { VerifyOtpDto } from "@app/dto/verify-otp-dto";
import { TwilioService } from "@app/vendors/twilio";

@Injectable()
export class OtpService {
  constructor(private readonly twilioService: TwilioService) {}

  sendVerifyOtp(phoneDto: PhoneDto): Promise<VerificationInstance> {
    return this.twilioService.sendOtpVerification(phoneDto);
  }

  async verifyOtp(
    verifyOtpDto: VerifyOtpDto,
  ): Promise<VerificationCheckInstance> {
    return this.twilioService.verifyOtp(verifyOtpDto);
  }
}
