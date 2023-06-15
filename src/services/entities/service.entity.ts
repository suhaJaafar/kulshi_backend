import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Unit } from 'src/units/entities/unit.entity';
import { Image } from '../../images/entities/image.entity';

import { ServiceStatus } from '../enums';

@Entity()
export class Service {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: Number })
  id: number;

  @Column()
  @ApiProperty({ example: 'Service Name' })
  name: string;

  @Column()
  @ApiProperty({ example: 'Service Summay' })
  summay: string;

  @Column()
  @ApiProperty({ example: 'Service Description' })
  description: string;

  @Column()
  @ApiProperty({ example: 'Service Cost' })
  cost: number;

  @Column({ default: false })
  @ApiProperty({ default: false })
  serviceStatus: ServiceStatus;

  @JoinColumn()
  @ManyToOne(() => Unit, (unit) => unit.services)
  unit: Unit;

  @JoinColumn()
  @OneToOne(() => Image, { cascade: true, onDelete: 'CASCADE' })
  @ApiProperty({ type: () => Image })
  cover: Image;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
