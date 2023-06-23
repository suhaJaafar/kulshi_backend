import { ApiProperty } from '@nestjs/swagger';
import { Shop } from 'src/shops/entities/shop.entity';
import { User } from 'src/users/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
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

  @OneToOne(() => User)
  user: User;

  @ManyToOne(() => Shop, (shop) => shop.phoneNumbers)
  shop: Shop;

  @CreateDateColumn()
  @ApiProperty({ type: Date })
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty({ type: Date })
  updatedAt: Date;
}
