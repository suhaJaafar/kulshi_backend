import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Unit } from 'src/units/entities/unit.entity';
import { Image } from '../../images/entities/image.entity';
import { Shop } from 'src/shops/entities/shop.entity';
import { User } from 'src/users/entities/user.entity';

@Entity()
export class Service {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: Number })
  id: number;

  @Column()
  @ApiProperty({ example: 'Service Name' })
  name: string;

  @Column()
  @ApiProperty({ example: 'Short summary' })
  summary: string;

  @Column()
  @ApiProperty({ example: 'Text content (Supports Markdown)' })
  description: string;

  @Column()
  @ApiProperty({ example: 'Service Cost' })
  cost: number;

  @Column({ default: false })
  @ApiProperty({ default: false })
  available: boolean;

  @JoinColumn()
  @ManyToOne(() => Unit, (unit) => unit.services)
  unit: Unit;

  @JoinColumn()
  @OneToOne(() => Image, { cascade: true, onDelete: 'CASCADE' })
  @ApiProperty({ type: () => Image })
  cover: Image;

  @JoinColumn()
  @ManyToOne(() => User, (user) => user.services)
  user: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
