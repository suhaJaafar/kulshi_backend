import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Category } from '../enum';

// type Relations = keyof Pick<Faq, 'bundles' | 'services' | 'seed'>;
// type PartialRelations = Partial<Pick<Faq>>;

@Entity()
export class Faq {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Question' })
  question: string;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Answer' })
  answer: string;

  @Column({ nullable: true, type: 'enum', enum: Category })
  @IsOptional()
  @IsEnum(Category)
  @ApiProperty({ enum: Category, nullable: true })
  category?: Category;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;
    
  static create(
    data: Omit<KulUnit, ExcludedEntityFields >,
  ) {
    const entity = new KulUnit();
    Object.assign(entity, data);
    return entity;
  }
}
