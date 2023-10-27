import { Inject, Injectable } from "@nestjs/common";
import { SearchClient, SearchIndex } from "algoliasearch";
import { ALGOLIA_PROVIDER } from "@app/constants";

@Injectable()
export class AlgoliaService {
  constructor(
    @Inject(ALGOLIA_PROVIDER) private readonly algoliaClient: SearchClient,
  ) {}

  initIndex(indexName: string): SearchIndex {
    return this.algoliaClient.initIndex(indexName);
  }
}
