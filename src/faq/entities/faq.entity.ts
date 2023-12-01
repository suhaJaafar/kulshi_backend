import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Category } from "@app/entities/category.entity";

@Entity()
export class Faq {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "Question" })
  question: string;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "Answer" })
  answer: string;

  @OneToOne(() => Category, (category) => category.faq, {
    nullable: true,
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  @JoinColumn()
  category?: Category;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  static create(data: Omit<Faq, ExcludedEntityFields>) {
    const entity = new Faq();
    Object.assign(entity, data);
    return entity;
  }
}
