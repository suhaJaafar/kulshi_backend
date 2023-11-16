import { User } from "@app/entities/user.entity";
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { UUID } from "typeorm/driver/mongodb/bson.typings";

@Entity()
export class Chat {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  message: string;

  @ManyToOne(() => User, (user) => user.chats, {
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
    eager: true,
  })
  user: User;

  // @ManyToOne(() => User, (user) => user.receiver, {
  //   onDelete: "CASCADE",
  //   orphanedRowAction: "delete",
  //   eager: true,
  // })
  // receiver: User;

  @CreateDateColumn()
  createdAt: Date;
}
