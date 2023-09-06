import { ApiProperty } from '@nestjs/swagger';
import { Shop } from 'src/shops/entities/shop.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity()
export class ShopPopularity {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: Number })
  id: number;

  @Column({ type: 'integer', nullable: true })
  @ApiProperty({ type: Number, example: 'Views Total', nullable: true })
  viewsTotal?: number | null;

  @Column({ type: 'integer', nullable: true })
  @ApiProperty({ type: Number, example: 'Views Weekly', nullable: true })
  viewsWeekly?: number | null;

  @ManyToOne(() => Shop, (shop) => shop.popularity, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  @ApiProperty({ type: () => Shop })
  shop: Shop;

  @CreateDateColumn()
  @ApiProperty({ example: '2023-07-01T19:15:54.052Z' })
  createdAt: Date;
}
