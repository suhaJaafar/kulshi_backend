import {
  BeforeInsert,
  BeforeUpdate,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Gender, UserRole } from '../enums';
import { ApiProperty } from '@nestjs/swagger';
import { KulImage } from '../../images/entities/kul-image.entity';
import { GoogleAccount } from '../../accounts/google-accounts/entities/google-account.entity';
import { PhoneAccount } from '../../accounts/phone-accounts/entities/phone-account.entity';
import { Shop } from '../../shops/entities/shop.entity';
import { PhoneNumber } from '../../phone-numbers/entities/phone-number.entity';
import { KulGeolocation } from 'src/geolocation/entities/kul-geolocation.entity';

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

  @JoinColumn()
  @OneToOne(() => GoogleAccount, { cascade: true })
  @ApiProperty({ type: () => GoogleAccount, nullable: true })
  googleAccount?: GoogleAccount | null;

  @JoinColumn()
  @OneToOne(() => PhoneAccount, { cascade: true })
  @ApiProperty({ type: () => PhoneAccount, nullable: true })
  phoneAccount?: PhoneAccount | null;

  @JoinColumn()
  @OneToOne(() => KulImage, { cascade: true })
  @ApiProperty({ type: () => KulImage })
  image?: KulImage | null;

  @JoinColumn()
  @OneToOne(() => Shop, (shop) => shop.user, { nullable: true, cascade: true })
  @ApiProperty({ type: () => Shop, nullable: true })
  shop?: Shop | null;

  @OneToOne(() => PhoneNumber, (phoneNumber) => phoneNumber.user, {
    cascade: true,
    eager: true,
  })
  @JoinColumn()
  phoneNumber: PhoneNumber;

  @JoinColumn()
  @OneToOne(() => KulGeolocation, (location) => location.user)
  @ApiProperty({ type: () => KulGeolocation, nullable: true })
  location: KulGeolocation;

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
      ExcludedEntityFields | 'roles' | 'displayName' | 'updateDisplayName'
    >,
  ): User {
    const user = new User();
    Object.assign(user, data);
    return user;
  }
}
