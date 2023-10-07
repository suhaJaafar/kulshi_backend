import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';
import { KulUnit } from '../../units/entities/unit.entity';
import { KulImage } from '../../images/entities/kul-image.entity';
import { Shop } from '../../shops/entities/shop.entity';
import { Category } from '../../categories/entities/category.entity';
import { Seed } from '../../database/seeder/entities/seed.entity';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsPositive,
  IsString,
} from 'class-validator';
import { Transform } from 'class-transformer';
import {
  parseStringBoolean,
  parseStringInt,
} from '../../common/utils/parsers.util';

type Relations = keyof Pick<
  Service,
  'shop' | 'unit' | 'category' | 'seed' | 'cover' | 'shopId'
>;
type PartialRelations = Partial<Pick<Service, Relations>>;
import { Popularity } from 'src/popularity/entities/popularity.entity';

@Entity()
export class Service {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Service Name' })
  name: string;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Short summary' })
  summary: string;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Text content (Supports Markdown)' })
  description: string;

  @Transform(parseStringInt)
  @Column()
  @IsInt()
  @IsPositive()
  @ApiProperty({ example: 1e4, description: 'Cost Of Service' })
  price: number;

  @Transform(parseStringBoolean)
  @Column({ default: false })
  @IsBoolean()
  @ApiProperty({ default: false })
  active: boolean;

  @JoinColumn()
  @ManyToOne(() => KulUnit, (unit) => unit.services, { eager: true })
  @ApiProperty({ type: () => KulUnit })
  unit: KulUnit;

  @JoinColumn()
  @OneToOne(() => KulImage, {
    cascade: true,
    nullable: true,
    eager: true,
  })
  @ApiProperty({ type: () => KulImage, nullable: true })
  cover?: KulImage;

  @ManyToOne(() => Shop, (shop) => shop.services, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  shop: Shop;

  @RelationId((service: Service) => service.shop)
  @ApiProperty()
  shopId: string;

  @ManyToOne(() => Category, (category) => category.services, { eager: true })
  @ApiProperty({ type: () => Category })
  category: Category;

  @OneToOne(() => Seed, (seed) => seed.service, {
    cascade: true,
    nullable: true,
  })
  seed?: Seed;

  @OneToMany(() => Popularity, (popularity) => popularity.service, {
    cascade: true,
    nullable: true,
  })
  popularity?: Popularity[];

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  static create(
    data: Omit<Service, ExcludedEntityFields | Relations> & PartialRelations,
  ): Service {
    const entity = new Service();
    Object.assign(entity, data);
    return entity;
  }
}
