import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { Image } from '../../images/entities/image.entity';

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
import { PhoneNumber } from 'src/phone-numbers/entities/phone-number.entity';
import { OpeningHour } from 'src/opening-hours/entities/opening-hour.entity';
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
  @ApiProperty({ type: Date })
  approved?: Date;

  @OneToOne(() => User, (user) => user.shop)
  @ApiProperty({ type: () => User, nullable: true })
  user?: User;

  @JoinColumn()
  @OneToOne(() => Image, {
    nullable: true,
    cascade: true,
    orphanedRowAction: 'delete',
  })
  @ApiProperty({ type: () => Image, nullable: true })
  cover?: Image | null;

  @JoinColumn()
  @OneToMany(() => Image, (image) => image.shop, {
    nullable: true,
    cascade: true,
    orphanedRowAction: 'delete',
  })
  @ApiProperty({ type: () => Image, nullable: true })
  images?: Image[] | null;

  @OneToMany(() => OpeningHour, (openingHour) => openingHour.shop)
  openingHours: OpeningHour[];

  @OneToMany(() => Bundle, (bundle) => bundle.shop, { cascade: ['remove'] })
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
