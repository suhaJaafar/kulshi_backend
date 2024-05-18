import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";
import { KulImage } from "@app/entities/kul-image.entity";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { User } from "@app/entities/user.entity";
import { Shop } from "@app/entities/shop.entity";
import { ChatParticipantType } from "../../common/enums/chat.enum";
import { Order } from "src/orders/entities/order.entity";

type Relations = keyof Pick<
  ChatMessage,
  "image" | "conversation" | "user" | "order"
>;
type PartialRelations = Partial<Pick<ChatMessage, Relations>>;

@Entity()
export class ChatMessage {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: "integer" })
  id: number;

  @Column({ nullable: true })
  @IsString()
  @IsOptional()
  @ApiProperty({ nullable: true })
  content?: string;

  /** Establishes Ownership */
  @ManyToOne(() => User, (user) => user.chatMessages, {
    nullable: true,
    onDelete: "SET NULL",
  })
  user?: User;

  @ManyToOne(() => Shop, (shop) => shop.chatMessages, {
    nullable: true,
    onDelete: "SET NULL",
  })
  shop?: Shop;

  @JoinColumn()
  @OneToOne(() => KulImage, (image) => image.chatMessage, {
    cascade: true,
    nullable: true,
  })
  @ApiProperty({ type: () => KulImage, nullable: true })
  image?: KulImage;

  @ManyToOne(() => ChatConversation, (conversation) => conversation.messages, {
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  conversation: ChatConversation;

  @JoinColumn()
  @OneToOne(() => Order, (order) => order.message, {
    nullable: true,
  })
  @ApiProperty({ type: () => Order, nullable: true })
  order?: Order;

  @Column({ nullable: true, enum: ChatParticipantType })
  @ApiProperty({ enum: ChatParticipantType, enumName: "ChatParticipantType" })
  participantType: ChatParticipantType;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  static create(
    data: Omit<ChatMessage, ExcludedEntityFields | Relations> &
      PartialRelations,
  ) {
    const entity = new ChatMessage();
    Object.assign(entity, data);
    return entity;
  }
}
