import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { ApiProperty } from "@nestjs/swagger";
import { User } from "@app/entities/user.entity";

type Relations = keyof Pick<Notification, "user">;
type PartialRelations = Partial<Pick<Notification, Relations>>;

@Entity()
export class Notification {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: "integer" })
  id: number;

  @Column()
  @ApiProperty()
  token: string;

  @ManyToOne(() => User, (user) => user.fcmTokens, {
    nullable: true,
    onDelete: "SET NULL",
  })
  user?: User;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  @UpdateDateColumn()
  updatedAt: Date;

  static create(
    data: Omit<Notification, ExcludedEntityFields | Relations> &
      PartialRelations,
  ) {
    const entity = new Notification();
    Object.assign(entity, data);
    return entity;
  }
}
