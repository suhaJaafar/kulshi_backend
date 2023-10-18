import { ApiProperty } from '@nestjs/swagger';
import { Bundle } from 'src/bundles/entities/bundle.entity';
import { Category } from 'src/categories/entities/category.entity';
import { Service } from 'src/services/entities/service.entity';
import { Shop } from 'src/shops/entities/shop.entity';
import {
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity()
export class View {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @ManyToOne(() => Shop, (shop) => shop.view, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  @Index('idx_shop_views', ['shopId'])
  shop: Shop;

  @ManyToOne(() => Service, (service) => service.view, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  @Index('idx_service_views', ['serviceId'])
  service: Service;

  @ManyToOne(() => Bundle, (bundle) => bundle.view, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  @Index('idx_bundle_views', ['bundleId'])
  bundle: Bundle;

  @ManyToOne(() => Category, (category) => category.view, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  @Index('idx_category_views', ['categoryId'])
  category: Category;

  @CreateDateColumn()
  @ApiProperty({ example: '2023-07-01T19:15:54.052Z' })
  createdAt: Date;
}
