import { Inject, Injectable } from "@nestjs/common";
import { FACEBOOK_CLIENT_PROVIDER, FacebookClient } from "./facebook";

@Injectable()
export class FacebookService {
  constructor(
    @Inject(FACEBOOK_CLIENT_PROVIDER)
    private readonly facebookClient: FacebookClient,
  ) {}

  async getUserData(accessToken: string) {
    return this.facebookClient.getUserData(accessToken);
  }
}
