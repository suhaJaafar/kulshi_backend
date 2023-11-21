import { User } from "@app/entities/user.entity";
import {
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ChatMessage } from "@app/entities/chat-message.entity";

type Relations = keyof Pick<
  ChatConversation,
  "chatMessages" | "user" | "shopOwner"
>;
type PartialRelations = Partial<Pick<ChatConversation, Relations>>;

@Entity()
export class ChatConversation {
  @PrimaryGeneratedColumn()
  id: number;

  @OneToMany(() => ChatMessage, (chat) => chat.chatConversation, {
    cascade: true,
  })
  chatMessages: ChatMessage[];

  @ManyToOne(() => User, (user) => user.chatConversations, {
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  user: User;

  @ManyToOne(() => User, (user) => user.receiver, {
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  shopOwner: User;

  @CreateDateColumn()
  createdAt: Date;

  static create(
    data: Omit<ChatConversation, ExcludedEntityFields | Relations> &
      PartialRelations,
  ): ChatConversation {
    const entity = new ChatConversation();
    Object.assign(entity, data);
    return entity;
  }
}
