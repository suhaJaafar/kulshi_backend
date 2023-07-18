import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { Image } from '../../images/entities/image.entity';

import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToMany,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Favorite } from 'src/favorites/entities/favorite.entity';
import { Bundle } from '../../bundles/entities/bundle.entity';
import { Service } from '../../services/entities/service.entity';

@Entity()
export class Shop {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({ format: 'uuid' })
  id: string;

  @Column()
  @ApiProperty({ example: 'Shop Name' })
  name: string;

  @Column({ type: 'text' })
  @ApiProperty({ example: 'Shop Bio' })
  bio: string;

  @Column({ type: 'text' })
  @ApiProperty({ example: 'Shop Description' })
  description: string;

  @Column({ default: false })
  @ApiProperty({ default: false })
  active: boolean;

  @Column({ nullable: true })
  @ApiProperty()
  approved?: Date;

  @OneToOne(() => User, (user) => user.shop)
  @ApiProperty({ type: () => User, nullable: true })
  user?: User;

  @JoinColumn()
  @OneToMany(() => Image, (image) => image.shop, { cascade: true })
  @ApiProperty({ type: () => Image, nullable: true })
  images?: Image[];

  @OneToMany(() => Bundle, (bundle) => bundle.shop, { cascade: ['remove'] })
  bundles?: Bundle[];

  @JoinColumn()
  @OneToMany(() => Service, (service) => service.shop, {
    cascade: ['insert', 'update', 'recover'],
  })
  @ApiProperty({ type: () => [Service], nullable: true })
  services?: Service[];

  @ManyToMany(() => User, (user) => user.favoriteShops)
  users: User[];

  @OneToMany(() => Favorite, (favorite) => favorite.shop)
  favorites: Favorite[];

  @CreateDateColumn()
  @ApiProperty({ type: Date })
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty({ type: Date })
  updatedAt: Date;

  static create(data: Omit<Shop, ExcludedEntityFields>) {
    const shop = new Shop();
    Object.assign(shop, data);
    return shop;
  }
}
