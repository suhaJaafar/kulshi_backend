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
  @ApiProperty({ type: Number })
  id: number;

  @Column()
  @ApiProperty({ example: 'Bundle Name' })
  name: string;

  @Column({ type: 'text' })
  @ApiProperty({ example: 'Bundle content' })
  content: string;

  @Column({ type: 'float' })
  @ApiProperty({ example: 'Shop prices' })
  price: number;

  @JoinColumn()
  @ManyToOne(() => Unit, (unit) => unit.bundles, { cascade: true })
  unit: Unit;

  @JoinColumn()
  @ManyToOne(() => Shop, (shop) => shop.bundles)
  shop: Shop;

  @ManyToMany(() => Service)
  @JoinTable()
  services: Service[];

  @CreateDateColumn()
  @ApiProperty({ type: Date })
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty({ type: Date })
  updatedAt: Date;
}
