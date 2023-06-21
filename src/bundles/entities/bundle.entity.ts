import { ApiProperty } from '@nestjs/swagger';
import { Shop } from 'src/shops/entities/shop.entity';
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
  @ApiProperty({ example: 'Shop price' })
  price: number;

  @JoinColumn()
  @ManyToOne(() => Unit, (unit) => unit.bundles)
  unit: Unit;

  @JoinColumn()
  @ManyToOne(() => Shop, (shop) => shop.bundles)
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
}
