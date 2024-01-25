import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";
import { KulImage } from "@app/entities/kul-image.entity";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { ChatParticipantType } from "../../common/enums/chat.enum";
import { User } from "@app/entities/user.entity";

type Relations = keyof Pick<ChatMessage, "images" | "conversation" | "sender">;
type PartialRelations = Partial<Pick<ChatMessage, Relations>>;

@Entity()
export class ChatMessage {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  /** Establishes Ownership */
  @ManyToOne(() => User, (user) => user.chatMessages, {
    nullable: true,
    onDelete: "SET NULL",
  })
  sender?: User;

  /** Used for presentation of messages */
  @Column({ type: "enum", enum: ChatParticipantType })
  @ApiProperty({ enum: ChatParticipantType, enumName: "ChatParticipantType" })
  senderType: ChatParticipantType;

  @Column({ nullable: true })
  @IsString()
  @IsOptional()
  @ApiProperty({ nullable: true })
  content?: string;

  @OneToMany(() => KulImage, (image) => image.chatMessage, {
    cascade: true,
    nullable: true,
  })
  @ApiProperty({ type: () => [KulImage], nullable: true })
  images?: KulImage[];

  @ManyToOne(() => ChatConversation, (conversation) => conversation.messages, {
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  conversation: ChatConversation;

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
