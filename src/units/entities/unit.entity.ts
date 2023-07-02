import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UnitOwnerType } from '../enums';
import { Service } from 'src/services/entities/service.entity';
import { Bundle } from '../../bundles/entities/bundle.entity';

@Entity()
export class Unit {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: Number })
  id: number;

  @Column()
  @ApiProperty({ example: 'Unit Name' })
  name: string;

  @Column({ default: false })
  @ApiProperty({ default: false })
  ownerType: UnitOwnerType;

  @OneToMany(() => Service, (service) => service.unit)
  services?: Service[];

  @OneToMany(() => Bundle, (bundle) => bundle.unit)
  bundles?: Bundle[];

  @CreateDateColumn()
  @ApiProperty({ example: '2023-07-01T19:15:54.052Z' })
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty({ example: '2023-07-01T19:15:54.052Z' })
  updatedAt: Date;
}
