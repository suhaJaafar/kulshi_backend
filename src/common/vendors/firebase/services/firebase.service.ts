import { Inject, Injectable } from "@nestjs/common";
import { FIREBASE_PROVIDER } from "@app/constants";
import type { app } from "firebase-admin/lib/firebase-namespace-api";
import type {
  Message,
  MulticastMessage,
} from "firebase-admin/lib/messaging/messaging-api";

@Injectable()
export class FirebaseService {
  constructor(
    @Inject(FIREBASE_PROVIDER)
    private readonly firebase: app.App,
  ) {}

  sendNotification(message: Message) {
    return this.firebase.messaging().send(message);
  }

  broadcastNotification(message: MulticastMessage) {
    return this.firebase.messaging().sendEachForMulticast(message);
  }
}
