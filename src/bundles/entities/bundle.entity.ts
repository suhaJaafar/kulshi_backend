import { ApiProperty } from '@nestjs/swagger';
import { Service } from '../../services/entities/service.entity';
import {
  AfterLoad,
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';
import { Shop } from '../../shops/entities/shop.entity';
import { Seed } from '../../database/seeder/entities/seed.entity';
import { IsBoolean, IsInt, IsNotEmpty, IsString } from 'class-validator';
import { View } from 'src/views/entities/view.entity';

type Relations = keyof Pick<Bundle, 'seed' | 'services' | 'shop' | 'shopId'>;
type PartialRelations = Partial<Pick<Bundle, Relations>>;

@Entity()
export class Bundle {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Holiday bundle' })
  name: string;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'A bundle for the holidays' })
  description: string;

  @Column()
  @IsInt()
  @ApiProperty({ example: 1e4 })
  price: number;

  @Column({ default: false })
  @IsBoolean()
  @ApiProperty({ default: false })
  active: boolean;

  @ManyToOne(() => Shop, (shop) => shop.bundles, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  shop: Shop;

  @RelationId((bundle: Bundle) => bundle.shop)
  @ApiProperty()
  shopId: string;

  @JoinTable()
  @ManyToMany(() => Service, {
    cascade: true,
    eager: true,
  })
  @ApiProperty({ type: () => Service, isArray: true })
  services: Service[];

  @OneToOne(() => Seed, (seed) => seed.bundle, {
    cascade: true,
    nullable: true,
  })
  seed?: Seed;

  @OneToMany(() => View, (view) => view.bundle, {
    cascade: true,
    nullable: true,
  })
  view?: View[];

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  @AfterLoad()
  setDefaultValues() {
    if (!this.services) this.services = [];
  }

  static create(
    data: Omit<Bundle, ExcludedEntityFields | Relations> & PartialRelations,
  ): Bundle {
    const entity = new Bundle();
    Object.assign(entity, data);
    return entity;
  }
}
