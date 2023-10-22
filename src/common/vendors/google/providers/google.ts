import { Provider } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { OAuth2Client } from "google-auth-library";
import { GOOGLE_PROVIDER } from "@app/constants";

export const Google: Provider = {
  provide: GOOGLE_PROVIDER,
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => {
    const clientId = configService.get<string>("GOOGLE_CLIENT_ID");
    const clientSecret = configService.get<string>("GOOGLE_CLIENT_SECRET");
    const redirectUri = configService.get<string>("PLATFORM_ADMIN_PANEL");
    return new OAuth2Client(clientId, clientSecret, redirectUri);
  },
};
