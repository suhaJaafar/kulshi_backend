import {
  Column,
  CreateDateColumn,
  Entity,
  OneToOne,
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

  @OneToOne(() => User, (user) => user.image)
  user: User;

  @CreateDateColumn()
  @ApiProperty({ type: Date })
  createdAt: Date;
}
