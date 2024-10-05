import { Provider } from "@nestjs/common";
import { FIREBASE_PROVIDER } from "@app/constants";
import { ConfigService } from "@nestjs/config";
import * as Firebase from "firebase-admin";

export const FirebaseProvider: Provider = {
  provide: FIREBASE_PROVIDER,
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => {
    return Firebase.initializeApp({
      credential: Firebase.credential.cert({
        projectId: configService.getOrThrow("FIREBASE_PROJECT_ID"),
        clientEmail: configService.getOrThrow("FIREBASE_CLIENT_EMAIL"),
        privateKey: configService
          .getOrThrow("FIREBASE_PRIVATE_KEY")
          .replace(/\\n/g, "\n"),
      }),
    });
  },
};
