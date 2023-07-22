import { ApiProperty } from '@nestjs/swagger';
import { Shop } from '../../shops/entities/shop.entity';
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
import { IsDate } from 'class-validator';

@Entity()
export class OpeningHour {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column()
  @IsDate()
  @ApiProperty({ type: Date })
  openFrom: Date;

  @Column()
  @IsDate()
  @ApiProperty({ type: Date })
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

  static create(data: Omit<OpeningHour, ExcludedEntityFields>): OpeningHour {
    const entity = new OpeningHour();
    Object.assign(entity, data);
    return entity;
  }
}
