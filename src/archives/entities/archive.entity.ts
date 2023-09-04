import {
  BeforeInsert,
  BeforeUpdate,
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { SupportedLanguages } from '../../common/enums';

@Entity()
@Unique(['slug', 'lang'])
export class Archive {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column()
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @Column()
  @ApiProperty()
  slug: string;

  @Column({ enum: SupportedLanguages })
  @ApiProperty({ enum: SupportedLanguages, enumName: 'SupportedLanguages' })
  @IsEnum(SupportedLanguages)
  lang?: SupportedLanguages;

  @Column({ type: 'text' })
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  content: string;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  @BeforeInsert()
  @BeforeUpdate()
  updateSlug() {
    this.slug = this.name.trim().toLowerCase().replace(/\s+/g, '-');
  }
}
