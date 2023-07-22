import { ApiProperty } from '@nestjs/swagger';
import { Service } from '../../services/entities/service.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Shop } from '../../shops/entities/shop.entity';
import { Unit } from '../../units/entities/unit.entity';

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

  @JoinColumn()
  @ManyToOne(() => Unit, (unit) => unit.bundles, { cascade: true })
  unit: Unit;

  @JoinColumn()
  @ManyToOne(() => Shop, (shop) => shop.bundles, { cascade: ['update'] })
  shop: Shop;

  @ManyToMany(() => Service, (service) => service.bundles)
  @JoinTable()
  services: Service[];

  @CreateDateColumn()
  @ApiProperty({ type: Date })
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty({ type: Date })
  updatedAt: Date;

  static create(data: Omit<Bundle, ExcludedEntityFields>): Bundle {
    const entity = new Bundle();
    Object.assign(entity, data);
    return entity;
  }
}
