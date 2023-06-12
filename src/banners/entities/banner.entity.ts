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
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({ format: 'uuid' })
  id: string;

  @Column()
  @ApiProperty({ example: 'Banner Title' })
  title: string;

  @Column({ type: 'text' })
  @ApiProperty({ example: 'Short Description' })
  summary: string;

  @Column({ type: 'text' })
  @ApiProperty({ example: 'Long Description' })
  content: string;

  @Column({ type: 'enum', enum: BannerStatus, default: BannerStatus.INACTIVE })
  @ApiProperty({ enum: BannerStatus, default: BannerStatus.INACTIVE })
  bannerStatus: BannerStatus;

  @Column({ type: 'timestamp' })
  @ApiProperty({ type: Date })
  startDate: Date;

  @Column({ type: 'timestamp' })
  @ApiProperty({ type: Date })
  expireDate: Date;

  @OneToOne(() => Image, { cascade: true })
  @JoinColumn()
  @ApiProperty({ type: () => Image })
  cover: Image;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
