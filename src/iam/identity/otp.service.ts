import { Inject, Injectable } from '@nestjs/common';
import { TWILIO_VERIFY_PROVIDER } from '../providers/twilio/twilio.provider';
import { PhoneDto } from '../authentication/phone/dto/phone.dto';
import { VerifyOtpDto } from '../authentication/phone/dto/verifyOtpDto';
import { ServiceContext as VerifyingService } from 'twilio/lib/rest/verify/v2/service';
import { VerificationInstance } from 'twilio/lib/rest/verify/v2/service/verification';
import { VerificationCheckInstance } from 'twilio/lib/rest/verify/v2/service/verificationCheck';
import { ChannelEnum } from '../authentication/phone/channelEnum';

@Injectable()
export class OtpService {
  constructor(
    @Inject(TWILIO_VERIFY_PROVIDER) private otpClient: VerifyingService,
  ) {}

  sendVerifyOtp(
    phoneDto: PhoneDto,
    channel: ChannelEnum = ChannelEnum.Sms,
  ): Promise<VerificationInstance> {
    const phone = `+${phoneDto.countryCode}${phoneDto.phoneNumber}`;
    return this.otpClient.verifications.create({
      to: phone,
      channel,
      locale: 'ar',
    });
  }

  async verifyOtp(
    verifyOtpDto: VerifyOtpDto,
  ): Promise<VerificationCheckInstance> {
    const phone = `+${verifyOtpDto.countryCode}${verifyOtpDto.phoneNumber}`;
    return this.otpClient.verificationChecks.create({
      to: phone,
      code: verifyOtpDto.otp.toString(),
    });
  }
}
