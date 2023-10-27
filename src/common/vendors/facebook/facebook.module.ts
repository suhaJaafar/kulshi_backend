import { Module } from "@nestjs/common";
import { FacebookClientProvider } from "./providers/facebook";
import { FacebookService } from "./services/facebook.service";

@Module({
  providers: [FacebookClientProvider, FacebookService],
  exports: [FacebookService],
})
export class FacebookModule {}
