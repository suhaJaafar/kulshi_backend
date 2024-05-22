import { Faq } from "@app/entities/faq.entity";
import { KulImage } from "@app/entities/kul-image.entity";
import { Seed } from "@app/entities/seed.entity";
import { Service } from "@app/entities/service.entity";
import { PlatformView } from "@app/entities/view.entity";
import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsString } from "class-validator";
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { CategoryUses } from "../category.enum";

type Relations = keyof Pick<Category, "image" | "services" | "seed">;
type PartialRelations = Partial<Pick<Category, Relations>>;

@Entity()
export class Category {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: "integer" })
  id: number;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "Category name" })
  name: string;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "Category description" })
  description: string;

  @Column({ type: "simple-array", nullable: true })
  @IsString({ each: true })
  @IsNotEmpty()
  @ApiProperty({ type: String, isArray: true })
  keywords: string[];

  @Column({ enum: CategoryUses, default: CategoryUses.Shop })
  @IsEnum(CategoryUses)
  @IsNotEmpty()
  @ApiProperty({ enum: CategoryUses, default: CategoryUses.Shop })
  usedFor: CategoryUses;

  @Column({ type: "integer", default: 0 })
  viewCount: number;

  @ManyToOne(() => KulImage, (image) => image.categories, { cascade: true })
  @ApiProperty({ type: () => KulImage })
  image: KulImage;

  @OneToMany(() => Service, (service) => service.category, { nullable: true })
  services?: Service[];

  @OneToOne(() => Seed, (seed) => seed.category, {
    cascade: true,
    nullable: true,
  })
  seed?: Seed;

  @OneToMany(() => PlatformView, (view) => view.category, {
    cascade: true,
    nullable: true,
  })
  views?: PlatformView[];

  @OneToMany(() => Service, (service) => service.shop, {
    nullable: true,
  })
  @ApiProperty({ type: () => [Faq], nullable: true })
  faqs?: Faq[];

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  static create(
    data: Omit<Category, ExcludedEntityFields | Relations> & PartialRelations,
  ) {
    const category = new Category();
    Object.assign(category, data);
    return category;
  }
}
