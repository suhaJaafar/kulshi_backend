import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Image } from '../../images/entities/image.entity';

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
  active: boolean;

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
