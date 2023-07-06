import { ApiProperty } from '@nestjs/swagger';
import { Shop } from 'src/shops/entities/shop.entity';
import { User } from 'src/users/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Weekday } from '../enums';

@Entity()
export class OpeningHour {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: Number })
  id: number;

  @Column()
  @ApiProperty()
  openFrom: Date;

  @Column()
  @ApiProperty()
  openTo: Date;

  @Column({ type: 'enum', enum: Weekday })
  @ApiProperty({ enum: Weekday })
  day: Weekday;

  @ManyToOne(() => Shop, (shop) => shop.openingHours, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'shopId' })
  shop: Shop;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
