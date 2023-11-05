import { Inject, Injectable } from "@nestjs/common";
import { FacebookClient } from "../providers/facebook";
import { FACEBOOK_CLIENT_PROVIDER } from "@app/constants";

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
