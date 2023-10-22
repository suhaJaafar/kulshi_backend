import { Inject, Injectable } from "@nestjs/common";
import { TWILIO_MESSAGING_PROVIDER, TWILIO_VERIFY_PROVIDER } from "./twilio";
import { ServiceContext as VerifyingService } from "twilio/lib/rest/verify/v2/service";
import { MessageContext as MessagingService } from "twilio/lib/rest/api/v2010/account/message";
import { PhoneDto } from "../../iam/authentication/phone/dto/phone.dto";
import { VerificationInstance } from "twilio/lib/rest/verify/v2/service/verification";
import { ChannelEnum } from "../../iam/authentication/phone/channelEnum";
import { VerifyOtpDto } from "../../iam/authentication/phone/dto/verify-otp-dto";
import { VerificationCheckInstance } from "twilio/lib/rest/verify/v2/service/verificationCheck";

@Injectable()
export class TwilioService {
  constructor(
    @Inject(TWILIO_VERIFY_PROVIDER)
    private readonly twilioVerify: VerifyingService,
    @Inject(TWILIO_MESSAGING_PROVIDER)
    private readonly twilioMessage: MessagingService,
  ) {}

  sendOtpVerification(phoneDto: PhoneDto): Promise<VerificationInstance> {
    const phone = `+${phoneDto.countryCode}${phoneDto.phoneNumber}`;
    return this.twilioVerify.verifications.create({
      to: phone,
      channel: phoneDto.channel ?? ChannelEnum.Sms,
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
}
