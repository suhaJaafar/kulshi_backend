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
  @ApiProperty()
  id: number;

  @Column()
  @ApiProperty({ nullable: true })
  totalViews?: number;

  @Column()
  @ApiProperty({ nullable: true })
  viewsWeekly?: number;

  @ManyToOne(() => Shop, (shop) => shop.popularity, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  shop: Shop;

  @ManyToOne(() => Service, (service) => service.popularity, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  service: Service;

  @CreateDateColumn()
  @ApiProperty({ example: '2023-07-01T19:15:54.052Z' })
  createdAt: Date;
}
