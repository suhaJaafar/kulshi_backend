import {
  BeforeInsert,
  BeforeUpdate,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinTable,
  ManyToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Gender, UserRole } from '../enums';
import { ApiProperty } from '@nestjs/swagger';
import { KulImage } from '../../images/entities/kul-image.entity';
import { GoogleAccount } from '../../iam/accounts/google-accounts/entities/google-account.entity';
import { Shop } from '../../shops/entities/shop.entity';
import { PhoneNumber } from '../../phone-numbers/entities/phone-number.entity';
import { KulGeolocation } from 'src/geolocation/entities/kul-geolocation.entity';
import { Seed } from '../../database/seeder/entities/seed.entity';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { ShopRequest } from '../../shop-request/entities/shop-request.entity';
import { FacebookAccount } from '../../iam/accounts/facebook-accounts/entities/facebook-account.entity';

type Relations = keyof Pick<
  User,
  | 'shop'
  | 'googleAccount'
  | 'phoneNumber'
  | 'seed'
  | 'location'
  | 'image'
  | 'favoriteShops'
>;
type PartialRelations = Partial<Pick<User, Relations>>;
type CreateOmittedParams = keyof Pick<
  User,
  'roles' | 'displayName' | 'location'
>;

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({ format: 'uuid' })
  id: string;

  @Column()
  @Index()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'John' })
  givenName: string;

  @Column({ nullable: true })
  @Index()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Doe', nullable: true })
  familyName?: string;

  @Column()
  @Index()
  @ApiProperty({ example: 'John Doe' })
  displayName: string;

  @Column({ nullable: true, type: 'enum', enum: Gender })
  @Index()
  @IsOptional()
  @IsEnum(Gender)
  @ApiProperty({ enum: Gender, nullable: true })
  gender?: Gender;

  @Column({ nullable: true })
  @Index()
  @IsOptional()
  @IsEmail()
  @ApiProperty({ format: 'email', nullable: true })
  email?: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    array: true,
    default: [UserRole.USER],
  })
  @Index()
  @ApiProperty({ enum: UserRole, isArray: true, default: [UserRole.USER] })
  roles: UserRole[];

  @OneToOne(() => GoogleAccount, (googleAccount) => googleAccount.user, {
    cascade: true,
    nullable: true,
  })
  googleAccount?: GoogleAccount;

  @OneToOne(() => FacebookAccount, (facebookAccount) => facebookAccount.user, {
    cascade: true,
    nullable: true,
  })
  facebookAccount?: FacebookAccount;

  @OneToOne(() => KulImage, (image) => image.user, {
    cascade: true,
    nullable: true,
    eager: true,
  })
  @ApiProperty({ type: () => KulImage, nullable: true })
  image?: KulImage;

  @OneToOne(() => Shop, (shop) => shop.user, {
    cascade: true,
    nullable: true,
    eager: true,
  })
  @ApiProperty({ type: () => Shop, nullable: true })
  shop?: Shop;

  @OneToOne(() => PhoneNumber, (phoneNumber) => phoneNumber.user, {
    cascade: true,
    nullable: true,
    eager: true,
  })
  @ApiProperty({ type: () => PhoneNumber, nullable: true })
  phoneNumber?: PhoneNumber;

  @OneToOne(() => ShopRequest, (requestShop) => requestShop.user, {
    cascade: true,
    nullable: true,
  })
  shopRequest?: ShopRequest;

  @OneToOne(() => Seed, (seed) => seed.user, {
    cascade: true,
    nullable: true,
  })
  seed?: Seed;

  @OneToOne(() => KulGeolocation, (location) => location.user, {
    cascade: true,
    nullable: true,
    eager: true,
  })
  @ApiProperty({ type: () => KulGeolocation, nullable: true })
  location?: KulGeolocation;

  @JoinTable({ name: 'favorite_shops' })
  @ManyToMany(() => Shop, { nullable: true })
  favoriteShops?: Shop[];

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  @BeforeInsert()
  @BeforeUpdate()
  prepare() {
    this.displayName = this.familyName
      ? `${this.givenName} ${this.familyName}`
      : this.givenName;
  }

  static create(
    data: Omit<User, ExcludedEntityFields | CreateOmittedParams | Relations> &
      PartialRelations,
  ): User {
    const user = new User();
    Object.assign(user, data);
    return user;
  }
}
