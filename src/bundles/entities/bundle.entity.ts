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
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Shop } from '../../shops/entities/shop.entity';
import { KulUnit } from '../../units/entities/unit.entity';
import { Seed } from '../../database/seeder/entities/seed.entity';
import { IsInt, IsNotEmpty, IsString } from 'class-validator';

type Relations = keyof Pick<Bundle, 'seed' | 'services' | 'unit' | 'shop'>;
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

  @ManyToOne(() => KulUnit, (unit) => unit.bundles, { eager: true })
  @ApiProperty({ type: () => KulUnit })
  unit: KulUnit;

  @ManyToOne(() => Shop, (shop) => shop.bundles, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  shop: Shop;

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
