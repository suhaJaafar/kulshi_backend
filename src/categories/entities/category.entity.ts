import {
  AfterLoad,
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { KulImage } from '../../images/entities/kul-image.entity';
import { Service } from '../../services/entities/service.entity';
import { Seed } from '../../database/seeder/entities/seed.entity';
import { IsNotEmpty, IsString } from 'class-validator';
import { View } from 'src/views/entities/view.entity';

type Relations = keyof Pick<Category, 'image' | 'services' | 'seed'>;
type PartialRelations = Partial<Pick<Category, Relations>>;

@Entity()
export class Category {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Category name' })
  name: string;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Category description' })
  description: string;

  @Column({ type: 'simple-array', nullable: true })
  @IsString({ each: true })
  @IsNotEmpty()
  @ApiProperty({ type: String, isArray: true })
  keywords: string[];

  @ManyToOne(() => KulImage, (image) => image.categories, {
    cascade: true,
    eager: true,
  })
  @ApiProperty({ type: () => KulImage })
  image: KulImage;

  @OneToMany(() => Service, (service) => service.category, { nullable: true })
  services?: Service[];

  @OneToOne(() => Seed, (seed) => seed.category, {
    cascade: true,
    nullable: true,
  })
  seed?: Seed;

  @OneToMany(() => View, (view) => view.category, {
    cascade: true,
    nullable: true,
  })
  view?: View[];

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  @AfterLoad()
  setDefaultValues() {
    if (!this.keywords) this.keywords = [];
  }

  static create(
    data: Omit<Category, ExcludedEntityFields | Relations> & PartialRelations,
  ) {
    const category = new Category();
    Object.assign(category, data);
    return category;
  }
}
