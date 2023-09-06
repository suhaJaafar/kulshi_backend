import { ApiProperty } from '@nestjs/swagger';
import { Service } from 'src/services/entities/service.entity';
import { Shop } from 'src/shops/entities/shop.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity()
export class Popularity {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: Number })
  id: number;

  @Column()
  @ApiProperty({ type: Number, example: 'Views Total', nullable: true })
  totalViews?: number;

  @Column()
  @ApiProperty({ type: Number, example: 'Views Weekly', nullable: true })
  viewsWeekly?: number;

  @ManyToOne(() => Shop, (shop) => shop.views, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  @ApiProperty({ type: () => Shop })
  shop: Shop;

  @ManyToOne(() => Service, (service) => service.views, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  @ApiProperty({ type: () => Service })
  service: Service;

  @CreateDateColumn()
  @ApiProperty({ example: '2023-07-01T19:15:54.052Z' })
  createdAt: Date;
}
