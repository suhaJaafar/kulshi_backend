import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Category } from "@app/entities/category.entity";

type Relations = keyof Pick<Faq, "category">;
type PartialRelations = Partial<Pick<Faq, Relations>>;

@Entity()
export class Faq {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: "integer" })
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

  @ManyToOne(() => Category, (category) => category.faqs, {
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  @ApiProperty({ type: () => Category })
  category: Category;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  static create(
    data: Omit<Faq, ExcludedEntityFields | Relations> & PartialRelations,
  ): Faq {
    const entity = new Faq();
    Object.assign(entity, data);
    return entity;
  }
}
