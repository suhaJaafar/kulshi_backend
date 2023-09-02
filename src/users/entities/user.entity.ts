import {
  BeforeInsert,
  BeforeUpdate,
  Column,
  CreateDateColumn,
  Entity,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Gender, UserRole } from '../enums';
import { ApiProperty } from '@nestjs/swagger';
import { KulImage } from '../../images/entities/kul-image.entity';
import { GoogleAccount } from '../../iam/accounts/google-accounts/entities/google-account.entity';
import { PhoneAccount } from '../../iam/accounts/phone-accounts/entities/phone-account.entity';
import { Shop } from '../../shops/entities/shop.entity';
import { PhoneNumber } from '../../phone-numbers/entities/phone-number.entity';
import { KulGeolocation } from 'src/geolocation/entities/kul-geolocation.entity';
import { Seed } from '../../database/seeder/entities/seed.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({ format: 'uuid' })
  id: string;

  @Column()
  @ApiProperty({ example: 'John' })
  givenName: string;

  @Column({ nullable: true })
  @ApiProperty({ example: 'Doe', nullable: true })
  familyName?: string;

  @Column()
  @ApiProperty({ example: 'John Doe' })
  displayName: string;

  @Column({ nullable: true, type: 'enum', enum: Gender })
  @ApiProperty({ enum: Gender, nullable: true })
  gender?: Gender;

  @Column({ nullable: true })
  @ApiProperty({ format: 'email', nullable: true })
  email?: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    array: true,
    default: [UserRole.USER],
  })
  @ApiProperty({ enum: UserRole, isArray: true, default: [UserRole.USER] })
  roles: UserRole[];

  @OneToOne(() => GoogleAccount, (googleAccount) => googleAccount.user, {
    cascade: true,
    nullable: true,
  })
  @ApiProperty({ type: () => GoogleAccount, nullable: true })
  googleAccount?: GoogleAccount | null;

  @OneToOne(() => PhoneAccount, (phoneAccount) => phoneAccount.user, {
    cascade: true,
    nullable: true,
  })
  @ApiProperty({ type: () => PhoneAccount, nullable: true })
  phoneAccount?: PhoneAccount | null;

  @OneToOne(() => KulImage, (image) => image.user, {
    cascade: true,
    nullable: true,
    eager: true,
  })
  @ApiProperty({ type: () => KulImage, nullable: true })
  image?: KulImage | null;

  @OneToOne(() => Shop, (shop) => shop.user, {
    cascade: true,
    nullable: true,
  })
  @ApiProperty({ type: () => Shop, nullable: true })
  shop?: Shop | null;

  @OneToOne(() => PhoneNumber, (phoneNumber) => phoneNumber.user, {
    cascade: true,
    nullable: true,
    eager: true,
  })
  @ApiProperty({ type: () => PhoneNumber, nullable: true })
  phoneNumber?: PhoneNumber;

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

  @CreateDateColumn()
  @ApiProperty({ type: Date })
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty({ type: Date })
  updatedAt: Date;

  @BeforeInsert()
  @BeforeUpdate()
  updateDisplayName() {
    this.displayName = this.familyName
      ? `${this.givenName} ${this.familyName}`
      : this.givenName;
  }

  static create(
    data: Omit<
      User,
      | ExcludedEntityFields
      | 'roles'
      | 'displayName'
      | 'updateDisplayName'
      | 'location'
    > &
      Partial<Pick<User, 'location'>>,
  ): User {
    const user = new User();
    Object.assign(user, data);
    return user;
  }
}
