import {
  AfterRemove,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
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
import { Logger } from "@nestjs/common";

type Relations = keyof Pick<
  KulImage,
  "user" | "categories" | "shop" | "banner" | "service" | "seed"
>;
type PartialRelations = Partial<Pick<KulImage, Relations>>;

// Keep the same name in the database
@Entity({ name: "image" })
export class KulImage {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: "integer" })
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

  @DeleteDateColumn({ default: null })
  deletedAt: Date | null;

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

  @OneToOne(() => Seed, (seed) => seed.image, { cascade: true, nullable: true })
  seed?: Seed;

  @OneToOne(() => ChatMessage, (chatMessage) => chatMessage.image, {
    onDelete: "CASCADE",
  })
  chatMessage?: ChatMessage;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  /** Creates an instance of an Image entity. */
  static create(
    newImage: Omit<KulImage, ExcludedEntityFields | Relations> &
      PartialRelations,
  ): KulImage {
    const image = new KulImage();
    Object.assign(image, newImage);
    return image;
  }

  /** Deletes the image from Cloudinary. */
  @AfterRemove()
  async cleanup() {
    if (this.publicId) {
      const logger = new Logger(KulImage.name);
      const configService = new ConfigService();
      const cloudinaryService = new CloudinaryService(configService);

      try {
        await cloudinaryService.deleteFile(this.publicId);
        logger.log(`Image deleted from Cloudinary: ${this.publicId}`);
      } catch (error) {
        logger.error(`Error deleting image from Cloudinary: ${error}`);
      }
    }
  }
}
