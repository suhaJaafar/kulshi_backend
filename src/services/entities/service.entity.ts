import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToMany,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Unit } from '../../units/entities/unit.entity';
import { KulImage } from '../../images/entities/kul-image.entity';
import { Bundle } from '../../bundles/entities/bundle.entity';
import { Shop } from '../../shops/entities/shop.entity';
import { Category } from '../../categories/entities/category.entity';

@Entity()
export class Service {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: Number })
  id: number;

  @Column()
  @ApiProperty({ example: 'Service Name' })
  name: string;

  @Column()
  @ApiProperty({ example: 'Short summary' })
  summary: string;

  @Column()
  @ApiProperty({ example: 'Text content (Supports Markdown)' })
  description: string;

  @Column()
  @ApiProperty({ example: 199, description: 'Cost Of Service' })
  cost: number;

  @Column({ default: false })
  @ApiProperty({ default: false })
  available: boolean;

  @JoinColumn()
  @ApiProperty({ title: 'Unit' })
  @ManyToOne(() => Unit, (unit) => unit.services)
  unit: Unit;

  @JoinColumn()
  @OneToOne(() => KulImage, {
    nullable: true,
    cascade: true,
    orphanedRowAction: 'delete',
  })
  @ApiProperty({ type: () => KulImage, nullable: true })
  cover?: KulImage | null;

  @ManyToOne(() => Shop, (shop) => shop.services)
  @ApiProperty({ type: () => Shop, nullable: true })
  shop?: Shop;

  @ManyToMany(() => Bundle, (bundle) => bundle.services)
  bundles?: Bundle[];

  @ManyToOne(() => Category, (category) => category.services)
  @ApiProperty({ type: () => Category })
  category: Category;

  @CreateDateColumn()
  @ApiProperty({ example: '2023-07-01T19:15:54.052Z' })
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty({ example: '2023-07-01T19:15:54.052Z' })
  updatedAt: Date;

  static create(data: Omit<Service, ExcludedEntityFields>): Service {
    const entity = new Service();
    Object.assign(entity, data);
    return entity;
  }
}
