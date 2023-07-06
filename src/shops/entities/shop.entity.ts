import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { Image } from '../../images/entities/image.entity';

import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { PhoneNumber } from 'src/phone-numbers/entities/phone-number.entity';
import { Service } from 'src/services/entities/service.entity';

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

  @JoinColumn()
  @OneToMany(() => PhoneNumber, (phoneNumber) => phoneNumber.shop, {
    cascade: true,
    eager: true,
  })
  phoneNumbers: PhoneNumber[];

  @ManyToOne(() => Service, (service) => service.shop)
  services: Service[];

  @CreateDateColumn()
  @ApiProperty({ type: Date })
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty({ type: Date })
  updatedAt: Date;
}
