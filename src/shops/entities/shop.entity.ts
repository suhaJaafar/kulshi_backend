import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { Image } from '../../images/entities/image.entity';

import {
  AfterInsert,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Bundle } from '../../bundles/entities/bundle.entity';
import { Service } from '../../services/entities/service.entity';
import { SearchService } from 'src/search/search.service';
import { Inject } from '@nestjs/common';
import { AlgoliaShop } from '../interface/algolia-shop.interface';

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

  @Inject()
  private searchService: SearchService;

  @AfterInsert()
  async indexToAlgolia() {
    const objectToSave: AlgoliaShop = {
      id: this.id.toString(),
      name: this.name,
      description: this.description,
      bio: this.bio,
      active: this.active,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };

    await this.searchService.indexShops([objectToSave]);
  }
}
