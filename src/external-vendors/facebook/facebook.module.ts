import { Module } from "@nestjs/common";
import { FacebookClientProvider } from "./facebook";
import { FacebookService } from "./facebook.service";

@Module({
  providers: [FacebookClientProvider, FacebookService],
  exports: [FacebookService],
})
export class FacebookModule {}
