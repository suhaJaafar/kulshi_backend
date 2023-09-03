import { ApiProperty } from '@nestjs/swagger';
import { Shop } from 'src/shops/entities/shop.entity';
import { User } from 'src/users/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Seed } from '../../database/seeder/entities/seed.entity';

@Entity('geolocation')
export class KulGeolocation {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: Number })
  id: number;

  @Column()
  @ApiProperty({ example: 'Iraq' })
  country: string;

  @Column()
  @ApiProperty({ example: 12456 })
  post_code?: number;

  @Column()
  @ApiProperty({ example: 'Baghdad' })
  state?: string;

  @Column()
  @ApiProperty({ example: 'Haifa street' })
  street?: string;

  @Column()
  @ApiProperty({ example: '100', nullable: true })
  home_number?: number;

  @Column('decimal', { precision: 10, scale: 6 })
  @ApiProperty({ type: Number })
  lat: number;

  @Column('decimal', { precision: 10, scale: 6 })
  @ApiProperty({ type: Number })
  lng: number;

  @JoinColumn()
  @OneToOne(() => Shop, (shop) => shop.location, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  shop?: Shop | null;

  @JoinColumn()
  @OneToOne(() => User, (user) => user.location, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  user?: User | null;

  @OneToOne(() => Seed, (seed) => seed.location, {
    cascade: true,
    nullable: true,
  })
  seed?: Seed | null;

  @CreateDateColumn()
  @ApiProperty({ type: Date })
  createdAt?: Date;

  @UpdateDateColumn()
  @ApiProperty({ type: Date })
  updatedAt?: Date;

  static create(
    data: Omit<KulGeolocation, ExcludedEntityFields>,
  ): KulGeolocation {
    const entity = new KulGeolocation();
    Object.assign(entity, data);
    return entity;
  }
}
