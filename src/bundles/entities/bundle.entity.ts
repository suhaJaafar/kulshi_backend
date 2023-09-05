import { ApiProperty } from '@nestjs/swagger';
import { Service } from '../../services/entities/service.entity';
import {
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

@Entity()
export class Bundle {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column()
  @ApiProperty({ example: 'Bundle Name' })
  name: string;

  @Column()
  @ApiProperty({ example: 'Text content (Supports Markdown)' })
  description: string;

  @Column()
  @ApiProperty({ example: 199 })
  price: number;

  @ManyToOne(() => KulUnit, (unit) => unit.bundles, { cascade: true })
  unit: KulUnit;

  @ManyToOne(() => Shop, (shop) => shop.bundles, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  shop: Shop;

  @JoinTable()
  @ManyToMany(() => Service, {
    eager: true,
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  services: Service[];

  @OneToOne(() => Seed, (seed) => seed.bundle, {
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

  static create(data: Omit<Bundle, ExcludedEntityFields | 'shop'>): Bundle {
    const entity = new Bundle();
    Object.assign(entity, data);
    return entity;
  }
}
