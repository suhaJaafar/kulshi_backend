import { Inject, Injectable } from "@nestjs/common";
import { GOOGLE_PROVIDER } from "./google";
import { LoginTicket, OAuth2Client } from "google-auth-library";
import { GetTokenResponse } from "google-auth-library/build/src/auth/oauth2client";

@Injectable()
export class GoogleService {
  constructor(@Inject(GOOGLE_PROVIDER) private readonly google: OAuth2Client) {}

  getTokenByCode(code: string): Promise<GetTokenResponse> {
    return this.google.getToken(code);
  }

  verifyIdToken(idToken: string): Promise<LoginTicket> {
    return this.google.verifyIdToken({ idToken });
  }
}
