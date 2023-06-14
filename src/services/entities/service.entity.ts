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

  @Column({
    enum: ServiceStatus,
    type: 'enum',
    default: ServiceStatus.NOT_AVAILABLE,
  })
  @ApiProperty({ enum: ServiceStatus, default: ServiceStatus.NOT_AVAILABLE })
  serviceStatus: ServiceStatus;

  @JoinColumn()
  @ManyToOne(() => Unit, (unit) => unit.services)
  unitId: Unit;

  @JoinColumn()
  @OneToOne(() => Image, { cascade: true })
  @ApiProperty({ type: () => Image })
  cover: Image;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
