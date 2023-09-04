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
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { Seed } from '../../database/seeder/entities/seed.entity';

@Entity()
@Unique(['countryCode', 'phoneNumber'])
export class PhoneNumber {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: Number })
  id: number;

  @Column()
  @ApiProperty({ type: Number, example: 964 })
  countryCode: number;

  @Column()
  @ApiProperty({ type: String, example: '770123456' })
  phoneNumber: string;

  @Column()
  @ApiProperty({ type: Date, nullable: true })
  phoneVerified?: Date;

  @JoinColumn()
  @OneToOne(() => User, (user) => user.phoneNumber, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  user?: User;

  @ManyToOne(() => Shop, (shop) => shop.phoneNumbers, {
    nullable: true,
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  shop?: Shop;

  @OneToOne(() => Seed, (seed) => seed.phoneNumber, {
    cascade: true,
    nullable: true,
  })
  seed?: Seed;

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
