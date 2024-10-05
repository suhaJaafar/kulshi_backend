import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { FirebaseProvider } from "@app/vendors/firebase/providers/firebase";
import { FirebaseService } from "@app/vendors/firebase/services/firebase.service";

@Module({
  imports: [ConfigModule],
  providers: [FirebaseProvider, FirebaseService],
  exports: [FirebaseService],
})
export class FirebaseModule {}
