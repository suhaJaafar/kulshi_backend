import { Provider } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { OAuth2Client } from "google-auth-library";
import { GOOGLE_PROVIDER } from "@app/constants";

export const Google: Provider = {
  provide: GOOGLE_PROVIDER,
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => {
    const clientId = configService.getOrThrow("GOOGLE_CLIENT_ID");
    const clientSecret = configService.getOrThrow("GOOGLE_CLIENT_SECRET");
    const redirectUri = configService.getOrThrow("PLATFORM_FRONTEND");
    return new OAuth2Client(clientId, clientSecret, redirectUri);
  },
};
