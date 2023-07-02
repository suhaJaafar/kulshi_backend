import {
  AfterRemove,
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { Category } from '../../categories/entities/category.entity';
import { ImageOwnerType } from '../enums';
import { Shop } from 'src/shops/entities/shop.entity';
import { Service } from 'src/services/entities/service.entity';
import { Banner } from '../../banners/entities/banner.entity';
import { CloudinaryService } from '../../cloudinary/cloudinary.service';
import { ConfigService } from '@nestjs/config';

@Entity()
export class Image {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: Number })
  id: number;

  @Column()
  @ApiProperty({ type: String, example: 'https://path.to/image' })
  url: string;

  @Column({ nullable: true })
  @ApiProperty({ type: String, description: 'Alt text', nullable: true })
  alt?: string;

  @Column({ nullable: true })
  @ApiProperty({ type: String, nullable: true })
  publicId?: string;

  @Column({ enum: ImageOwnerType })
  @ApiProperty({ enum: ImageOwnerType })
  ownerType: ImageOwnerType;

  @Column({ type: 'simple-array', nullable: true })
  @ApiProperty({ type: () => [String], nullable: true })
  keywords?: string[];

  @OneToOne(() => User, (user) => user.image)
  user?: User;

  @OneToMany(() => Category, (category) => category.image)
  categories?: Category[];

  @ManyToOne(() => Shop, (shop) => shop.images)
  shop?: Shop;

  @OneToOne(() => Banner, (banner) => banner.cover, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  banner?: Banner;

  @OneToOne(() => Service, (service) => service.cover, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  service?: Service;

  @CreateDateColumn()
  @ApiProperty({ type: Date })
  createdAt: Date;

  /** Creates an instance of an Image entity. */
  static create(
    newImage: Omit<Image, ExcludedEntityFields | 'deleteCloudinaryImage'>,
  ): Image {
    const image = new Image();
    Object.assign(image, newImage);
    return image;
  }

  /** Deletes the image from Cloudinary. */
  @AfterRemove()
  async deleteCloudinaryImage() {
    if (this.publicId) {
      const configService = new ConfigService();
      const cloudinaryService = new CloudinaryService(configService);

      await cloudinaryService.deleteFile(this.publicId);
    }
  }
}
