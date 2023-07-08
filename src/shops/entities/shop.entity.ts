import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { Image } from '../../images/entities/image.entity';

import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToMany,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Service } from 'src/services/entities/service.entity';
import { Favorite } from 'src/favorites/entities/favorite.entity';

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
  user: User;

  @JoinColumn()
  @OneToMany(() => Image, (image) => image.shop, { cascade: true })
  @ApiProperty({ type: () => Image })
  images: Image[];

  @ManyToOne(() => Service, (service) => service.shop)
  services: Service[];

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
}
