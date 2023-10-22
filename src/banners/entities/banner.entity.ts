import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { ApiProperty } from "@nestjs/swagger";
import { KulImage } from "../../images/entities/kul-image.entity";
import { IsBoolean, IsDate, IsNotEmpty, IsString } from "class-validator";
import { Transform } from "class-transformer";
import {
  parseStringBoolean,
  parseStringDate,
} from "../../common/utils/parsers.util";

export type BannerRequiredFields = keyof Pick<
  Banner,
  "title" | "summary" | "content" | "startAt" | "expireAt"
>;

type Relations = keyof Pick<Banner, "cover">;
type PartialRelations = Partial<Pick<Banner, Relations>>;

@Entity()
export class Banner {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "Banner title" })
  title: string;

  @Column({ type: "text" })
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "Banner summary" })
  summary: string;

  @Column({ type: "text" })
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "Banner content" })
  content: string;

  @Column({ default: false })
  @Transform(parseStringBoolean)
  @IsBoolean()
  @ApiProperty({ default: false })
  active: boolean;

  @Column()
  @Transform(parseStringDate)
  @IsDate()
  @ApiProperty({ example: new Date().toISOString() })
  startAt: Date;

  @Column()
  @Transform(parseStringDate)
  @IsDate()
  @ApiProperty({ example: new Date().toISOString() })
  expireAt: Date;

  @JoinColumn()
  @OneToOne(() => KulImage, {
    cascade: true,
    eager: true,
  })
  @ApiProperty({ type: () => KulImage })
  cover: KulImage;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  static create(
    data: Omit<Banner, ExcludedEntityFields | Relations> & PartialRelations,
  ) {
    const entity = new Banner();
    Object.assign(entity, data);
    return entity;
  }
}
