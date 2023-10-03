import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { KulImage } from '../../images/entities/kul-image.entity';
import {
  AfterLoad,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Favorite } from 'src/favorites/entities/favorite.entity';
import { PhoneNumber } from '../../phone-numbers/entities/phone-number.entity';
import { OpeningHour } from '../../opening-hours/entities/opening-hour.entity';
import { Bundle } from '../../bundles/entities/bundle.entity';
import { Service } from '../../services/entities/service.entity';
import { Category } from '../../categories/entities/category.entity';
import { Seed } from '../../database/seeder/entities/seed.entity';
import { KulGeolocation } from 'src/geolocation/entities/kul-geolocation.entity';
import { IsInt, IsNotEmpty, IsString } from 'class-validator';

type Relations = keyof Pick<
  Shop,
  | 'images'
  | 'user'
  | 'openingHours'
  | 'phoneNumbers'
  | 'categories'
  | 'services'
  | 'bundles'
  | 'seed'
  | 'location'
>;
type PartialRelations = Partial<Pick<Shop, Relations>>;

@Entity()
export class Shop {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({ format: 'uuid' })
  id: string;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Shop Name' })
  name: string;

  @Column({ type: 'text' })
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Shop Bio' })
  bio: string;

  @Column({ type: 'text' })
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Shop Description' })
  description: string;

  @Column({ default: false })
  @ApiProperty({ default: false })
  active: boolean;

  @Column({ nullable: true })
  @IsInt()
  @ApiProperty({ nullable: true })
  coverId?: number;

  @JoinColumn()
  @OneToOne(() => User, (user) => user.shop, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
    nullable: true,
  })
  @ApiProperty({ type: () => User, nullable: true })
  user?: User;

  @OneToMany(() => KulImage, (image) => image.shop, {
    cascade: true,
    nullable: true,
    eager: true,
  })
  @ApiProperty({ type: () => [KulImage], nullable: true })
  images?: KulImage[];

  @OneToMany(() => OpeningHour, (openingHour) => openingHour.shop, {
    cascade: true,
    nullable: true,
    eager: true,
  })
  @ApiProperty({ type: () => [OpeningHour], nullable: true })
  openingHours?: OpeningHour[];

  @OneToMany(() => Service, (service) => service.shop, {
    cascade: true,
    nullable: true,
    eager: true,
  })
  @ApiProperty({ type: () => [Service], nullable: true })
  services?: Service[];

  @ManyToMany(() => User, (user) => user.favoriteShops)
  users: User[];

  @OneToMany(() => Favorite, (favorite) => favorite.shop)
  favorites: Favorite[];

  @OneToMany(() => Bundle, (bundle) => bundle.shop, {
    cascade: true,
    nullable: true,
    eager: true,
  })
  @ApiProperty({ type: () => [Bundle], nullable: true })
  bundles?: Bundle[];

  @JoinTable()
  @ManyToMany(() => Category, { eager: true })
  @ApiProperty({ type: () => [Category] })
  categories: Category[];

  @OneToMany(() => PhoneNumber, (phoneNumber) => phoneNumber.shop, {
    cascade: true,
    nullable: true,
    eager: true,
  })
  @ApiProperty({ type: () => [PhoneNumber], nullable: true })
  phoneNumbers?: PhoneNumber[];

  @OneToOne(() => Seed, (seed) => seed.shop, { cascade: true, nullable: true })
  seed?: Seed;

  @OneToOne(() => KulGeolocation, (location) => location.shop, {
    cascade: true,
    nullable: true,
    eager: true,
  })
  @ApiProperty({ type: () => KulGeolocation, nullable: true })
  location?: KulGeolocation;

  @Column({ nullable: true })
  @ApiProperty({ nullable: true })
  approvedAt?: Date;

  @Column({ nullable: true })
  @ApiProperty({ nullable: true, required: true })
  requestedAt?: Date;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  @AfterLoad()
  setDefaultValues() {
    if (!this.images) this.images = [];
    if (!this.services) this.services = [];
    if (!this.bundles) this.bundles = [];
    if (!this.phoneNumbers) this.phoneNumbers = [];
    if (!this.openingHours) this.openingHours = [];
    if (!this.categories) this.categories = [];
  }

  static create(
    data: Omit<Shop, ExcludedEntityFields | Relations> & PartialRelations,
  ) {
    const shop = new Shop();
    Object.assign(shop, data);
    return shop;
  }
}
