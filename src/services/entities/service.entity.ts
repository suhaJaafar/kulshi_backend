import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
// import { Shop } from './shop.entity';
// import { CommonImage } from './common-image.entity';
// import { Bundle } from './bundle.entity';
// import { Translation } from './translation.entity';
// import { OrderedService } from './ordered-service.entity';
// import { ShoppingCart } from './shopping-cart.entity';

@Entity()
export class Service {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ nullable: true, type: 'text' })
  description: string;

  @Column('float')
  cost: number;

  @Column()
  unit: string;

  // @Column()
  // shopId: string;

  // @Column()
  // commonImageId: number;

  @Column({ default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  //   @ManyToOne(() => Shop, shop => shop.services, { onDelete: 'CASCADE' })
  //   shop: Shop;

  //   @ManyToOne(() => CommonImage, commonImage => commonImage.services)
  //   image: CommonImage;

  //   @OneToMany(() => Bundle, bundle => bundle.service)
  //   bundles: Bundle[];

  //   @OneToMany(() => Translation, translation => translation.service)
  //   translations: Translation[];

  //   @OneToMany(() => OrderedService, orderedService => orderedService.service)
  //   orderedServices: OrderedService[];

  //   @OneToMany(() => ShoppingCart, shoppingCart => shoppingCart.service)
  //   shoppingCarts: ShoppingCart[];
}
