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
import { IsNotEmpty, IsString } from 'class-validator';

type Relations = keyof Pick<KulUnit, 'bundles' | 'services' | 'seed'>;
type PartialRelations = Partial<Pick<KulUnit, Relations>>;

@Entity('unit')
export class KulUnit {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column({ unique: true })
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Unit Name' })
  name: string;

  @OneToMany(() => Service, (service) => service.unit, { nullable: true })
  services?: Service[];

  @OneToMany(() => Bundle, (bundle) => bundle.unit, { nullable: true })
  bundles?: Bundle[];

  @OneToOne(() => Seed, (seed) => seed.unit, { cascade: true, nullable: true })
  seed?: Seed;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  static create(
    data: Omit<KulUnit, ExcludedEntityFields | Relations> & PartialRelations,
  ) {
    const entity = new KulUnit();
    Object.assign(entity, data);
    return entity;
  }
}
