import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";
import { User } from "@app/entities/user.entity";
import { ChatMessage } from "@app/entities/chat-message.entity";
import { ApiProperty } from "@nestjs/swagger";
import { Shop } from "@app/entities/shop.entity";
import { ChatParticipant } from "../../common/enums/chat.enum";

type Relations = keyof Pick<ChatConversation, "user" | "shop" | "messages">;
type PartialRelations = Partial<Pick<ChatConversation, Relations>>;

@Entity()
@Unique(["user", "shop"])
export class ChatConversation {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, (user) => user.chatConversations)
  user: User;

  @ManyToOne(() => Shop, (shop) => shop.chatConversations)
  @ApiProperty({ type: () => Shop })
  shop: Shop;

  @OneToMany(() => ChatMessage, (message) => message.conversation, {
    cascade: ["insert", "remove", "soft-remove", "recover"],
  })
  @ApiProperty({ type: () => [ChatMessage] })
  messages: ChatMessage[];

  @Column({ type: "enum", enum: ChatParticipant, nullable: true })
  @Index()
  @ApiProperty({ enum: ChatParticipant, nullable: true })
  closedBy: ChatParticipant | null;

  @ApiProperty()
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty()
  @UpdateDateColumn()
  updatedAt: Date;

  static create(
    data: Omit<
      ChatConversation,
      ExcludedEntityFields | Relations | "closedBy"
    > &
      PartialRelations,
  ) {
    const entity = new ChatConversation();
    Object.assign(entity, data);
    return entity;
  }
}
