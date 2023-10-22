import {
  BeforeInsert,
  BeforeUpdate,
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";
import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsString } from "class-validator";
import { SupportedLanguages } from "../../common/enums";

export type ArchiveRequiredFields = keyof Pick<
  Archive,
  "name" | "content" | "lang"
>;

@Entity()
@Unique(["slug", "lang"])
export class Archive {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "About us" })
  name: string;

  @Column({ type: "text" })
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "Archive content" })
  content: string;

  @Column()
  @ApiProperty({ example: "about-us" })
  slug: string;

  @Column({
    enum: SupportedLanguages,
    default: SupportedLanguages.AR,
  })
  @IsEnum(SupportedLanguages)
  @ApiProperty({
    enum: SupportedLanguages,
    enumName: "SupportedLanguages",
    default: SupportedLanguages.AR,
  })
  lang: SupportedLanguages;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  @BeforeInsert()
  @BeforeUpdate()
  prepare() {
    this.slug = this.name.trim().toLowerCase().replace(/\s+/g, "-");
  }

  static create(data: Pick<Archive, ArchiveRequiredFields>): Archive {
    const archive = new Archive();
    Object.assign(archive, data);
    return archive;
  }
}
