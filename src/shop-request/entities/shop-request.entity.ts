import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsInt,
  IsLatitude,
  IsLongitude,
  IsMobilePhone,
  IsNotEmpty,
  IsPositive,
  IsString,
} from 'class-validator';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  Point,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { IraqiStates } from '../enums';
import { User } from '../../users/entities/user.entity';

type Relations = keyof Pick<ShopRequest, 'user'>;
type PartialRelations = Partial<Pick<ShopRequest, Relations>>;

@Entity()
export class ShopRequest {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Shop Name' })
  name: string;

  @Column({ type: 'text' })
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Shop Bio' })
  bio: string;

  @Column({ type: 'text' })
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Shop Description' })
  description: string;

  @Column()
  @IsInt()
  @IsPositive()
  @ApiProperty({ example: 964 })
  countryCode: number;

  @Column()
  @IsMobilePhone()
  @ApiProperty({ example: '770123456' })
  phoneNumber: string;

  @Column({ nullable: true })
  @IsEmail()
  @ApiProperty({ example: 'example@email.com', nullable: true })
  email?: string;

  @Column({ nullable: true })
  @IsString()
  @ApiProperty({ example: 'You message', nullable: true })
  message?: string;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Iraq' })
  country: string;

  @Column({ type: 'enum', enum: IraqiStates })
  @IsEnum(IraqiStates)
  @ApiProperty({ enum: IraqiStates, example: 'BAGHDAD' })
  state: IraqiStates;

  @Column('geography', { spatialFeatureType: 'Point', srid: 4326 })
  @ApiProperty({
    example: { type: 'Point', coordinates: [12.37287323, 0.237848734] },
  })
  coordinates: Point;

  @JoinColumn()
  @OneToOne(() => User, (user) => user.shopRequest, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
    nullable: true,
  })
  @ApiProperty({ type: () => User })
  user?: User;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp', default: null })
  deletedAt: Date | null;

  static create(
    data: Omit<ShopRequest, ExcludedEntityFields | Relations> &
      PartialRelations,
  ) {
    const requestShop = new ShopRequest();
    Object.assign(requestShop, data);
    return requestShop;
  }
}
