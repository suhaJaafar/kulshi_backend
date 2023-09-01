import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { KulImage } from '../../images/entities/kul-image.entity';
import { Shop } from '../../shops/entities/shop.entity';
import { Service } from '../../services/entities/service.entity';
import { Seed } from '../../database/seeder/entities/seed.entity';

@Entity()
export class Category {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: Number })
  id: number;

  @Column()
  @ApiProperty()
  name: string;

  @Column()
  @ApiProperty()
  description: string;

  @Column({ type: 'simple-array', nullable: true })
  @ApiProperty({ type: () => [String], nullable: true })
  keywords: string[];

  @ManyToOne(() => KulImage, (image) => image.categories)
  @ApiProperty({ type: () => KulImage, nullable: true })
  image?: KulImage;

  @JoinTable()
  @ManyToMany(() => Shop, (shop) => shop.categories)
  shops?: Shop[];

  @OneToMany(() => Service, (service) => service.category)
  services?: Service[];

  @OneToOne(() => Seed, (seed) => seed.category, {
    cascade: true,
    nullable: true,
  })
  seed?: Seed;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  static create(data: Omit<Category, ExcludedEntityFields>) {
    const category = new Category();
    Object.assign(category, data);
    return category;
  }
}
