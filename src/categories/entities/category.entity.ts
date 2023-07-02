import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Image } from '../../images/entities/image.entity';

@Entity()
export class Category {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: Number })
  id: number;

  @Column()
  @ApiProperty()
  name: string;

  @Column()
  @ApiProperty()
  description: string;

  @Column({ type: 'simple-array', nullable: true })
  @ApiProperty({ type: () => [String], nullable: true })
  keywords: string[];

  @JoinColumn()
  @ManyToOne(() => Image, (image) => image.categories, { cascade: true })
  @ApiProperty({ type: () => Image })
  image: Image;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;
}
