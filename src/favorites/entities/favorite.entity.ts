import { Service } from 'src/services/entities/service.entity';
import { Shop } from 'src/shops/entities/shop.entity';
import { User } from 'src/users/entities/user.entity';
import { Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Favorite {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, (user) => user.favoriteItems)
  favoriteItems: User;

  @ManyToOne(() => Shop, (shop) => shop.favorites)
  shop: Shop;

  @ManyToOne(() => Service, (service) => service.favorites)
  service: Service;
}
