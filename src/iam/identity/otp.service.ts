import { Injectable } from "@nestjs/common";
import { PhoneDto } from "../authentication/phone/dto/phone.dto";
import { VerifyOtpDto } from "../authentication/phone/dto/verify-otp-dto";
import { VerificationInstance } from "twilio/lib/rest/verify/v2/service/verification";
import { VerificationCheckInstance } from "twilio/lib/rest/verify/v2/service/verificationCheck";
import { TwilioService } from "../../external-vendors/twilio/twilio.service";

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
