import {
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ApiProperty } from "@nestjs/swagger";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { KulImage } from "@app/entities/kul-image.entity";

type Relations = keyof Pick<ChatMessage, "chatConversation" | "images">;
type PartialRelations = Partial<Pick<ChatMessage, Relations>>;

@Entity()
export class ChatMessage {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @ApiProperty({ nullable: true })
  message?: string;

  @OneToMany(() => KulImage, (i) => i.chatMessage, { cascade: true })
  @ApiProperty({ nullable: true, type: [KulImage] })
  images?: KulImage[];

  @ManyToOne(() => ChatConversation, (chat) => chat.chatMessages, {
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
    eager: true,
  })
  chatConversation: ChatConversation;

  @CreateDateColumn()
  createdAt: Date;

  static create(
    data: Omit<ChatMessage, ExcludedEntityFields | Relations> &
      PartialRelations,
  ): ChatMessage {
    const entity = new ChatMessage();
    Object.assign(entity, data);
    return entity;
  }
}
