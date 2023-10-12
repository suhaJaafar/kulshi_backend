import { Provider } from '@nestjs/common';
import axios, { AxiosResponse } from 'axios';

export const FACEBOOK_CLIENT_PROVIDER = 'FACEBOOK_VERIFY';

export class FacebookClient {
  private readonly version = 'v18.0';
  private readonly url = new URL('https://graph.facebook.com');

  getUserData(
    accessToken: string,
  ): Promise<AxiosResponse<FBPublicProfileResponse>> {
    const url = new URL(`/${this.version}/me`, this.url);
    url.search = new URLSearchParams({
      access_token: accessToken,
      fields: 'id,name,first_name,last_name,gender,email,picture',
      method: 'get',
      pretty: '0',
      sdk: 'joey',
      suppress_http_code: '1',
    }).toString();

    return axios.get(url.toString(), {
      headers: { accept: 'application/json' },
    });
  }
}

export const FacebookClientProvider: Provider = {
  provide: FACEBOOK_CLIENT_PROVIDER,
  useFactory: (): FacebookClient => {
    return new FacebookClient();
  },
};
