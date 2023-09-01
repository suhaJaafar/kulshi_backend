import { ApiProperty } from '@nestjs/swagger';
import { Shop } from '../../shops/entities/shop.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Weekday } from '../enums';
import { IsDate } from 'class-validator';
import { Seed } from '../../database/seeder/entities/seed.entity';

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

  @ManyToOne(() => Shop, (shop) => shop.openingHours, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  shop: Shop;

  @OneToOne(() => Seed, (seed) => seed.openingHour, {
    cascade: true,
    nullable: true,
  })
  seed?: Seed;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  static create(
    data: Omit<OpeningHour, ExcludedEntityFields | 'shop'> &
      Partial<Pick<OpeningHour, 'shop'>>,
  ): OpeningHour {
    const entity = new OpeningHour();
    Object.assign(entity, data);
    return entity;
  }
}
