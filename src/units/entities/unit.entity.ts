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

@Entity()
export class Unit {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: Number })
  id: number;

  @Column()
  @ApiProperty({ example: 'Unit Name' })
  name: string;

  @Column({ enum: UnitOwnerType })
  @ApiProperty({ enum: UnitOwnerType })
  ownerType: UnitOwnerType;

  @OneToMany(() => Service, (service) => service.unit)
  services: Service[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
