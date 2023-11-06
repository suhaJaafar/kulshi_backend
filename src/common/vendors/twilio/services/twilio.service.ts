import { Inject, Injectable } from "@nestjs/common";
import {
  TWILIO_MESSAGING_PROVIDER,
  TWILIO_VERIFY_PROVIDER,
} from "@app/constants";
import { ServiceContext as VerifyingService } from "twilio/lib/rest/verify/v2/service";
import { MessageListInstance } from "twilio/lib/rest/api/v2010/account/message";
import { VerificationInstance } from "twilio/lib/rest/verify/v2/service/verification";
import { VerificationCheckInstance } from "twilio/lib/rest/verify/v2/service/verificationCheck";
import { PhoneDto } from "@app/dto/phone.dto";
import { PhoneChannel } from "@app/enums";
import { VerifyOtpDto } from "@app/dto/verify-otp-dto";

@Injectable()
export class TwilioService {
  constructor(
    @Inject(TWILIO_VERIFY_PROVIDER)
    private readonly twilioVerify: VerifyingService,
    @Inject(TWILIO_MESSAGING_PROVIDER)
    private readonly twilioMessage: MessageListInstance,
  ) {}

  sendOtpVerification(phoneDto: PhoneDto): Promise<VerificationInstance> {
    const phone = `+${phoneDto.countryCode}${phoneDto.phoneNumber}`;
    return this.twilioVerify.verifications.create({
      to: phone,
      channel: phoneDto.channel ?? PhoneChannel.Sms,
      locale: "ar",
    });
  }

  async verifyOtp(
    verifyOtpDto: VerifyOtpDto,
  ): Promise<VerificationCheckInstance> {
    const phone = `+${verifyOtpDto.countryCode}${verifyOtpDto.phoneNumber}`;
    return this.twilioVerify.verificationChecks.create({
      to: phone,
      code: verifyOtpDto.otp,
    });
  }

  async sendMessage(
    { phoneNumber, countryCode, channel }: PhoneDto,
    message: string,
  ) {
    const phone = `+${countryCode}${phoneNumber}`;
    const prefix = channel === PhoneChannel.WhatsApp ? "whatsapp:" : "";
    return this.twilioMessage.create({
      body: prefix + message,
      from: prefix + process.env.TWILIO_PHONE_NUMBER,
      to: phone,
    });
  }
}
