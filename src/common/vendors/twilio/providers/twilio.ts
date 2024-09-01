import { Provider } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as twilio from "twilio";
import { Twilio } from "twilio";
import { ServiceContext as VerifyingService } from "twilio/lib/rest/verify/v2/service";
import { MessageListInstance } from "twilio/lib/rest/api/v2010/account/message";
import {
  TWILIO_MESSAGING_PROVIDER,
  TWILIO_NOTIFY_PROVIDER,
  TWILIO_VERIFY_PROVIDER,
} from "@app/constants";

export const TwilioVerifyProvider: Provider = {
  provide: TWILIO_VERIFY_PROVIDER,
  inject: [ConfigService],
  useFactory: (configService: ConfigService): VerifyingService => {
    const accountSid = configService.getOrThrow("TWILIO_ACCOUNT_SID");
    const authToken = configService.getOrThrow("TWILIO_AUTH_TOKEN");
    const serviceSid = configService.getOrThrow("TWILIO_VERIFY_SERVICE_SID");
    const twilioClient = twilio(accountSid, authToken);

    return twilioClient.verify.v2.services(serviceSid);
  },
};

export const TwilioMessagingProvider: Provider = {
  provide: TWILIO_MESSAGING_PROVIDER,
  inject: [ConfigService],
  useFactory: (configService: ConfigService): MessageListInstance => {
    const accountSid = configService.getOrThrow("TWILIO_ACCOUNT_SID");
    const authToken = configService.getOrThrow("TWILIO_AUTH_TOKEN");
    const twilioClient = twilio(accountSid, authToken);

    return twilioClient.messages;
  },
};

export const TwilioNotifyProvider: Provider = {
  provide: TWILIO_NOTIFY_PROVIDER,
  useFactory: (configService: ConfigService) => {
    return new Twilio(
      configService.getOrThrow("TWILIO_ACCOUNT_SID"),
      configService.getOrThrow("TWILIO_AUTH_TOKEN"),
    );
  },
  inject: [ConfigService],
};
