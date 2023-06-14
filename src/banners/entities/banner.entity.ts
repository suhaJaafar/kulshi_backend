import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Image } from '../../images/entities/image.entity';
import { BannerStatus } from '../enums';

@Entity()
export class Banner {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: Number })
  id: number;

  @Column()
  @ApiProperty({ example: 'Banner Title' })
  title: string;

  @Column({ type: 'text' })
  @ApiProperty({ example: 'Short Description' })
  summary: string;

  @Column({ type: 'text' })
  @ApiProperty({ example: 'Long Description' })
  content: string;

  @Column({ default: false })
  @ApiProperty({ default: false })
  bannerStatus: BannerStatus;

  @Column()
  @ApiProperty()
  startAt: Date;

  @Column()
  @ApiProperty()
  expireAt: Date;

  @OneToOne(() => Image, { cascade: true, onDelete: 'CASCADE' })
  @JoinColumn()
  @ApiProperty({ type: () => Image })
  cover: Image;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
