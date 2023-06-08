import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { Image } from '../../images/entities/image.entity';

import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class Shop {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({ format: 'uuid' })
  id: string;

  @Column({ nullable: false })
  @ApiProperty({ example: 'Shop Name' })
  name: string;

  @Column({ nullable: false, type: 'text' })
  @ApiProperty({ example: 'Shop Bio', nullable: true })
  bio?: string;

  @Column({ nullable: false, type: 'text' })
  @ApiProperty({ example: 'Shop Description', nullable: true })
  description?: string;

  @Column('text', { array: true, default: '{}' })
  emails?: string[];

  @Column({ nullable: false })
  userId: string;

  @ManyToOne(() => User, (user) => user.shops)
  user: User;

  @JoinColumn()
  @OneToMany(() => Image, (image) => image.shop)
  images: Image[];

  @CreateDateColumn()
  @ApiProperty({ type: Date })
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty({ type: Date })
  updatedAt: Date;
}
