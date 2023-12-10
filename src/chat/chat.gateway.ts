import {
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import { Server } from "socket.io";
import { ChatEvents } from "./types";

@WebSocketGateway({ namespace: "chat" })
export class ChatGateway {
  @WebSocketServer() server: Server<ChatEvents, ChatEvents>;

  @SubscribeMessage("message")
  handleMessage(_: any, __: any): string {
    return "Hello world!";
  }

  sendMessage(newMessage: { message: string }) {
    this.server.emit("newMessage", newMessage);
  }
}
