import { ApiProperty } from '@nestjs/swagger';
import { Shop } from '../../shops/entities/shop.entity';
import { User } from '../../users/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class PhoneNumber {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: Number })
  id: number;

  @Column()
  @ApiProperty({ type: 'number' })
  post_code: number;

  @Column()
  @ApiProperty({ type: 'number' })
  phone_number: number;

  @JoinColumn()
  @OneToOne(() => User, (user) => user.phoneNumber, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  user?: User;

  @ManyToOne(() => Shop, (shop) => shop.phoneNumbers, {
    nullable: true,
  })
  shop?: Shop;

  @CreateDateColumn()
  @ApiProperty({ type: Date })
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty({ type: Date })
  updatedAt: Date;

  static create(data: Omit<PhoneNumber, ExcludedEntityFields>): PhoneNumber {
    const entity = new PhoneNumber();
    Object.assign(entity, data);
    return entity;
  }
}
