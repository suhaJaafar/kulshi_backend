import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";
import { KulImage } from "@app/entities/kul-image.entity";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { ChatParticipant } from "../../common/enums/chat.enum";
import { User } from "@app/entities/user.entity";

type Relations = keyof Pick<ChatMessage, "images" | "conversation" | "author">;
type PartialRelations = Partial<Pick<ChatMessage, Relations>>;

@Entity()
export class ChatMessage {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column({ nullable: true })
  @IsString()
  @IsOptional()
  @ApiProperty({ nullable: true })
  message?: string;

  @ManyToOne(() => User, (user) => user.chatMessages)
  author: User;

  @Column({ type: "enum", enum: ChatParticipant })
  sender: ChatParticipant;

  @OneToMany(() => KulImage, (image) => image.chatMessage, {
    cascade: true,
    nullable: true,
  })
  @ApiProperty({ type: () => [KulImage], nullable: true })
  images?: KulImage[];

  @ManyToOne(() => ChatConversation, (conversation) => conversation.messages, {
    cascade: ["update"],
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  conversation: ChatConversation;

  @Column({ nullable: true })
  @Index()
  @ApiProperty({ nullable: true })
  deletedAt?: Date;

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
