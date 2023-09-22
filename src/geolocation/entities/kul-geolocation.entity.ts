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
import {
  IsInt,
  IsLatitude,
  IsLongitude,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

type Relations = keyof Pick<KulGeolocation, 'user' | 'shop' | 'seed'>;
type PartialRelations = Partial<Pick<KulGeolocation, Relations>>;

// Transforms string decimal to number
const transformer = {
  to(value: any) {
    return value;
  },
  from(value: any) {
    return parseFloat(value);
  },
};

@Entity('geolocation')
export class KulGeolocation {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Iraq' })
  country: string;

  @Column({ nullable: true })
  @IsOptional()
  @IsInt()
  @ApiProperty({ example: 12456, nullable: true })
  postCode?: number;

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  @ApiProperty({ example: 'Baghdad', nullable: true })
  state?: string;

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  @ApiProperty({ example: 'Haifa street', nullable: true })
  street?: string;

  @Column({ nullable: true })
  @IsOptional()
  @IsInt()
  @ApiProperty({ example: 100, nullable: true })
  houseNumber?: number;

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  @ApiProperty({ example: 'Next to City Haul tower', nullable: true })
  extraInfo?: string;

  @Column('decimal', { precision: 10, scale: 6, transformer })
  @IsLatitude()
  @ApiProperty({ example: 0.237848734 })
  lat: number;

  @Column('decimal', { precision: 10, scale: 6, transformer })
  @IsLongitude()
  @ApiProperty({ example: 12.37287323 })
  lng: number;

  @JoinColumn()
  @OneToOne(() => Shop, (shop) => shop.location, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
    nullable: true,
  })
  shop?: Shop;

  @JoinColumn()
  @OneToOne(() => User, (user) => user.location, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
    nullable: true,
  })
  user?: User;

  @OneToOne(() => Seed, (seed) => seed.location, {
    cascade: true,
    nullable: true,
  })
  seed?: Seed;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  static create(
    data: Omit<KulGeolocation, ExcludedEntityFields | Relations> &
      PartialRelations,
  ): KulGeolocation {
    const entity = new KulGeolocation();
    Object.assign(entity, data);
    return entity;
  }
}
