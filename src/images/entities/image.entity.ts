import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';

@Entity()
export class Image {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: Number })
  id: number;

  @Column()
  @ApiProperty({ type: String, example: 'https://path.to/image' })
  url: string;

  @ManyToOne(() => User, (user) => user.images)
  @ApiProperty({ name: 'userId', type: 'string', format: 'uuid' })
  user: User;

  @CreateDateColumn()
  @ApiProperty({ type: Date })
  createdAt: Date;
}
