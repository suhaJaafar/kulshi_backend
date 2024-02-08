import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  UnauthorizedException,
} from "@nestjs/common";
import { Observable } from "rxjs";
import type { Socket } from "socket.io";
import { ExtendedError } from "socket.io/dist/namespace";
import {
  extractTokenFromSocket,
  extractTokenFromSocketCookie,
} from "@app/utils";
import { JwtService } from "@nestjs/jwt";
import { jwtConfig } from "@app/configs";
import { ConfigType } from "@nestjs/config";
import { Errors } from "@app/constants";
import { InjectRepository } from "@nestjs/typeorm";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { Repository } from "typeorm";

@Injectable()
export class WebsocketAuthenticationGuard {
  private readonly logger = new Logger(WebsocketAuthenticationGuard.name);

  constructor(
    private readonly jwtService: JwtService,
    @Inject(jwtConfig.KEY)
    private readonly jwtConfiguration: ConfigType<typeof jwtConfig>,
    @InjectRepository(ChatConversation)
    private readonly conversationRepo: Repository<ChatConversation>,
  ) {}

  async middleware(socket: Socket, next: (err?: ExtendedError) => void) {
    try {
      if (this.canActivate(socket)) {
        // TODO: Move it to a namespace
        const conversationId = socket.handshake.query.conversationId;

        // Missing conversationId
        if (
          conversationId === undefined ||
          typeof conversationId !== "string"
        ) {
          next(
            new BadRequestException(Errors.MISSING_OR_INVALID_CONVERSATION_ID),
          );
          return;
        }
        const conversation = await this.conversationRepo.findOne({
          loadEagerRelations: false,
          where: { id: +conversationId },
          relations: {
            user: true,
            shop: {
              user: true,
            },
          },
        });

        // Conversation not found
        if (!conversation) {
          throw new BadRequestException(Errors.CONVERSATION_NOT_FOUND);
        }

        // Conversation is closed
        if (conversation.closedBy) {
          throw new BadRequestException(Errors.CHAT_CONVERSATION_CLOSED);
        }

        // A participant is no longer available
        if (!conversation.user || !conversation.shop?.user) {
          throw new BadRequestException(
            Errors.CHAT_PARTICIPANT_NO_LONGER_AVAILABLE,
          );
        }

        // User is not a participant of the conversation
        if (
          conversation.user.id !== socket.handshake.auth.sub &&
          conversation.shop.user.id !== socket.handshake.auth.sub
        ) {
          throw new UnauthorizedException();
        }
        next();
      } else {
        next(new UnauthorizedException());
      }
    } catch (err) {
      this.logger.error(err);
      next(err);
    }
  }

  canActivate(
    socket: Socket,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const authHeader = extractTokenFromSocket(socket);
    const cookieToken = extractTokenFromSocketCookie(socket);

    if (authHeader) {
      socket.handshake.auth = this.verifyToken(authHeader);
      return true;
    } else if (cookieToken) {
      socket.handshake.auth = this.verifyToken(cookieToken);
      return true;
    }

    return false;
  }

  private verifyToken(token: string): ActiveUserData {
    try {
      return this.jwtService.verify(token, this.jwtConfiguration);
    } catch (err) {
      throw new UnauthorizedException(err);
    }
  }
}
