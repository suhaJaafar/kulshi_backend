import {
  AfterLoad,
  AfterRemove,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsOptional, IsString } from "class-validator";
import { Transform } from "class-transformer";
import { User } from "@app/entities/user.entity";
import { Category } from "@app/entities/category.entity";
import { ImageOwnerType } from "@app/enums";
import { Shop } from "@app/entities/shop.entity";
import { Service } from "@app/entities/service.entity";
import { Banner } from "@app/entities/banner.entity";
import { CloudinaryService } from "@app/vendors/cloudinary";
import { ConfigService } from "@nestjs/config";
import { Seed } from "@app/entities/seed.entity";
import { parseSimpleArray } from "@app/utils";
import { ChatMessage } from "@app/entities/chat-message.entity";

type Relations = keyof Pick<
  KulImage,
  "user" | "categories" | "shop" | "banner" | "service" | "chatMessage" | "seed"
>;
type PartialRelations = Partial<Pick<KulImage, Relations>>;

// Keep the same name in the database
@Entity({ name: "image" })
export class KulImage {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column()
  @ApiProperty({ example: "https://path.to/image" })
  url: string;

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  @ApiProperty({ example: "Alt text", nullable: true })
  alt?: string;

  @Column({ nullable: true })
  @ApiProperty({ nullable: true })
  publicId?: string;

  @Column({ enum: ImageOwnerType })
  @IsEnum(ImageOwnerType)
  @ApiProperty({ enum: ImageOwnerType })
  ownerType: ImageOwnerType;

  @Column({ type: "simple-array", nullable: true })
  @Transform(parseSimpleArray)
  @IsOptional()
  @IsString({ each: true })
  @ApiProperty({ type: String, isArray: true, nullable: true })
  keywords?: string[];

  @JoinColumn()
  @OneToOne(() => User, (user) => user.image, {
    nullable: true,
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  user?: User;

  @OneToMany(() => Category, (category) => category.image, { nullable: true })
  categories?: Category[];

  @ManyToOne(() => Shop, (shop) => shop.images, {
    nullable: true,
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  shop?: Shop;

  @OneToOne(() => Banner, (banner) => banner.cover, {
    nullable: true,
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  banner?: Banner;

  @OneToOne(() => Service, (service) => service.cover, {
    nullable: true,
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  service?: Service;

  @ManyToOne(() => ChatMessage, (chatMessage) => chatMessage.images, {
    nullable: true,
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  chatMessage?: ChatMessage;

  @OneToOne(() => Seed, (seed) => seed.image, { cascade: true, nullable: true })
  seed?: Seed;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  /** Deletes the image from Cloudinary. */
  @AfterRemove()
  async cleanup() {
    if (this.publicId) {
      const configService = new ConfigService();
      const cloudinaryService = new CloudinaryService(configService);

      await cloudinaryService.deleteFile(this.publicId);
    }
  }

  @AfterLoad()
  setDefaultValues() {
    if (!this.keywords) this.keywords = [];
  }

  /** Creates an instance of an Image entity. */
  static create(
    newImage: Omit<KulImage, ExcludedEntityFields | Relations> &
      PartialRelations,
  ): KulImage {
    const image = new KulImage();
    Object.assign(image, newImage);
    return image;
  }
}
