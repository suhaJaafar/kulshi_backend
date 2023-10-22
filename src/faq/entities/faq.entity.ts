import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Category } from "../enum";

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

  @Column({ type: "enum", enum: Category })
  @IsOptional()
  @IsEnum(Category)
  @ApiProperty({ enum: Category })
  category: Category;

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
