import { Module } from "@nestjs/common";
import { Google } from "./providers/google";
import { GoogleService } from "./services/google.service";
import { ConfigModule } from "@nestjs/config";

@Module({
  imports: [ConfigModule],
  providers: [Google, GoogleService],
  exports: [GoogleService],
})
export class GoogleModule {}
