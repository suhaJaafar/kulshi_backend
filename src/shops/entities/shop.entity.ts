import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { KulImage } from '../../images/entities/kul-image.entity';

import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { PhoneNumber } from '../../phone-numbers/entities/phone-number.entity';
import { OpeningHour } from '../../opening-hours/entities/opening-hour.entity';
import { Bundle } from '../../bundles/entities/bundle.entity';
import { Service } from '../../services/entities/service.entity';
import { IsDate } from 'class-validator';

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
  @IsDate()
  @ApiProperty({ type: Date, nullable: true })
  approved?: Date;

  @OneToOne(() => User, (user) => user.shop)
  @ApiProperty({ type: () => User, nullable: true })
  user?: User;

  @JoinColumn()
  @OneToOne(() => KulImage, {
    nullable: true,
    cascade: true,
    orphanedRowAction: 'delete',
  })
  @ApiProperty({ type: () => KulImage, nullable: true })
  cover?: KulImage | null;

  @JoinColumn()
  @OneToMany(() => KulImage, (image) => image.shop, {
    nullable: true,
    cascade: true,
    orphanedRowAction: 'delete',
  })
  @ApiProperty({ type: () => [KulImage], nullable: true })
  images?: KulImage[] | null;

  @OneToMany(() => OpeningHour, (openingHour) => openingHour.shop)
  openingHours: OpeningHour[];

  @OneToMany(() => Bundle, (bundle) => bundle.shop, { cascade: ['remove'] })
  @ApiProperty({ type: () => [Bundle], nullable: true })
  bundles?: Bundle[];

  @JoinColumn()
  @OneToMany(() => PhoneNumber, (phoneNumber) => phoneNumber.shop, {
    cascade: true,
    eager: true,
  })
  phoneNumbers: PhoneNumber[];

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
}
