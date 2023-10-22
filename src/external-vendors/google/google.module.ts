import { Module } from "@nestjs/common";
import { Google } from "./google";
import { GoogleService } from "./google.service";
import { ConfigModule } from "@nestjs/config";

@Module({
  imports: [ConfigModule],
  providers: [Google, GoogleService],
  exports: [GoogleService],
})
export class GoogleModule {}
