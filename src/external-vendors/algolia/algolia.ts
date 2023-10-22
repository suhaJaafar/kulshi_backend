import { Provider } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import algoliasearch, { SearchClient } from "algoliasearch";

export const ALGOLIA_PROVIDER = "ALGOLIA";

export const Algolia: Provider = {
  provide: ALGOLIA_PROVIDER,
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => {
    const applicationId = configService.get<string>("ALGOLIA_APP_ID") ?? "";
    const adminApiKey = configService.get<string>("ALGOLIA_API_KEY") ?? "";

    const algoliaClient: SearchClient = algoliasearch(
      applicationId,
      adminApiKey,
    );

    return algoliaClient;
  },
};
