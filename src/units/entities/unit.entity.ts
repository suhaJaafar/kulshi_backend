import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Service } from '../../services/entities/service.entity';
import { Bundle } from '../../bundles/entities/bundle.entity';

@Entity()
export class Unit {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: Number })
  id: number;

  @Column({ unique: true })
  @ApiProperty({ example: 'Unit Name' })
  name: string;

  @OneToMany(() => Service, (service) => service.unit)
  @ApiProperty({ type: () => [Service], nullable: true })
  services?: Service[];

  @OneToMany(() => Bundle, (bundle) => bundle.unit)
  bundles?: Bundle[];

  @CreateDateColumn()
  @ApiProperty({ example: '2023-07-01T19:15:54.052Z' })
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty({ example: '2023-07-01T19:15:54.052Z' })
  updatedAt: Date;

  static create(data: Omit<Unit, ExcludedEntityFields | 'services'>) {
    const entity = new Unit();
    Object.assign(entity, data);
    return entity;
  }
}
