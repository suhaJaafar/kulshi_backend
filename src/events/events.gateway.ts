import {
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import { Server } from "socket.io";
import { ChatEvents } from "./types";
import { NestGateway } from "@nestjs/websockets/interfaces/nest-gateway.interface";
import { Logger } from "@nestjs/common";

@WebSocketGateway({ namespace: "events", cors: true })
export class EventsGateway implements NestGateway {
  logger: Logger = new Logger(EventsGateway.name);
  @WebSocketServer() server: Server<ChatEvents, ChatEvents>;

  afterInit(server: Server) {
    server.use((socket, next) => {
      next();
    });
  }

  @SubscribeMessage("chat-message")
  handleMessage(_: any, __: any) {
    this.sendChatMessage({ message: "Hello from the server!" });
  }

  sendChatMessage(newMessage: { message: string }) {
    this.server.emit("chatMessage", newMessage);
  }
}
