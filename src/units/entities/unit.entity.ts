import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Service } from '../../services/entities/service.entity';
import { Bundle } from '../../bundles/entities/bundle.entity';
import { Seed } from '../../database/seeder/entities/seed.entity';

@Entity('unit')
export class KulUnit {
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

  @OneToOne(() => Seed, (seed) => seed.unit, { cascade: true, nullable: true })
  seed?: Seed;

  @CreateDateColumn()
  @ApiProperty({ example: '2023-07-01T19:15:54.052Z' })
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty({ example: '2023-07-01T19:15:54.052Z' })
  updatedAt: Date;

  static create(data: Omit<KulUnit, ExcludedEntityFields | 'services'>) {
    const entity = new KulUnit();
    Object.assign(entity, data);
    return entity;
  }
}
