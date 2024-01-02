import { Injectable } from "@nestjs/common";
import { LoginTicket, OAuth2Client } from "google-auth-library";
import { GetTokenResponse } from "google-auth-library/build/src/auth/oauth2client";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class GoogleService {
  constructor(private readonly configService: ConfigService) {}

  getTokenByCode(
    code: string,
    frontendUrl?: string,
  ): Promise<GetTokenResponse> {
    const google = this.initGoogle(frontendUrl);
    return google.getToken(code);
  }

  verifyIdToken(idToken: string, frontendUrl?: string): Promise<LoginTicket> {
    const google = this.initGoogle(frontendUrl);
    return google.verifyIdToken({ idToken });
  }

  private initGoogle(frontendUrl?: string) {
    const clientId = this.configService.get<string>("GOOGLE_CLIENT_ID");
    const clientSecret = this.configService.get<string>("GOOGLE_CLIENT_SECRET");
    const platformFrontend =
      this.configService.get<string>("PLATFORM_FRONTEND");
    return new OAuth2Client(
      clientId,
      clientSecret,
      frontendUrl ?? platformFrontend,
    );
  }
}
