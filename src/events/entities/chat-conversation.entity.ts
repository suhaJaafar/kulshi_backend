import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";
import { User } from "@app/entities/user.entity";
import { ChatMessage } from "@app/entities/chat-message.entity";
import { ApiProperty } from "@nestjs/swagger";
import { Shop } from "@app/entities/shop.entity";
import { ChatParticipantType } from "../../common/enums/chat.enum";
import { Order } from "src/orders/entities/order.entity";

type Relations = keyof Pick<
  ChatConversation,
  "user" | "shop" | "messages" | "order"
>;
type PartialRelations = Partial<Pick<ChatConversation, Relations>>;

@Entity()
@Unique(["user", "shop"])
export class ChatConversation {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: "integer" })
  id: number;

  @ManyToOne(() => User, (user) => user.chatConversations, {
    nullable: true,
    onDelete: "SET NULL",
  })
  @ApiProperty({ type: () => User, nullable: true })
  user?: User;

  @ManyToOne(() => Shop, (shop) => shop.chatConversations, {
    nullable: true,
    onDelete: "SET NULL",
  })
  @ApiProperty({ type: () => Shop, nullable: true })
  shop?: Shop;

  @OneToMany(() => ChatMessage, (message) => message.conversation, {
    cascade: true,
  })
  @ApiProperty({ type: () => [ChatMessage] })
  messages: ChatMessage[];

  @OneToOne(() => Order, (order) => order.conversation, {
    cascade: true,
  })
  @ApiProperty({ type: () => [Order] })
  order: Order[];

  @Index()
  @Column({ type: "enum", enum: ChatParticipantType, nullable: true })
  @ApiProperty({
    enum: ChatParticipantType,
    enumName: "ChatParticipantType",
    nullable: true,
    required: false,
  })
  closedBy?: ChatParticipantType | null;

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
