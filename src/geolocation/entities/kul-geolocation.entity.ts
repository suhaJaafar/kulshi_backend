import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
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

@Entity()
export class KulGeolocation {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: Number })
  id: number;

  @Column()
  @ApiProperty({ example: 'Country Name' })
  @IsOptional()
  country?: string;

  @Column()
  @ApiProperty({ example: 'Post Code' })
  @IsOptional()
  post_code_country?: number;

  @Column()
  @ApiProperty({ example: 'State Name' })
  @IsOptional()
  state?: string;

  @Column()
  @ApiProperty({ example: 'Street Name' })
  @IsOptional()
  street?: string;

  @Column()
  @ApiProperty({ example: 'Home Number', nullable: true })
  @IsOptional()
  home_number?: number;

  @Column('decimal', { precision: 10, scale: 6 })
  @ApiProperty({ type: 'decimal', nullable: true })
  @IsOptional()
  lat?: number;

  @Column('decimal', { precision: 10, scale: 6 })
  @ApiProperty({ type: 'decimal', nullable: true })
  @IsOptional()
  lng?: number;

  @JoinColumn()
  @OneToOne(() => Shop, (shop) => shop.location, {
    nullable: true,
    cascade: ['insert', 'update', 'recover'],
  })
  @ApiProperty({ type: () => Shop, nullable: true })
  shop?: Shop | null;

  @JoinColumn()
  @OneToOne(() => User, (user) => user.location, {
    nullable: true,
    cascade: ['insert', 'update', 'recover'],
  })
  @ApiProperty({ type: () => User, nullable: true })
  user?: User | null;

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
