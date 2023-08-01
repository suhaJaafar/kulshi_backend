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
import { Shop } from '../../shops/entities/shop.entity';
import { Service } from '../../services/entities/service.entity';
import { Banner } from '../../banners/entities/banner.entity';
import { CloudinaryService } from '../../cloudinary/cloudinary.service';
import { ConfigService } from '@nestjs/config';

// Keep the same name in the database
@Entity({ name: 'image' })
export class KulImage {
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

  @OneToOne(() => Service, (service) => service.cover)
  service?: Service;

  @CreateDateColumn()
  @ApiProperty({ type: Date })
  createdAt: Date;

  /** Creates an instance of an Image entity. */
  static create(
    newImage: Omit<KulImage, ExcludedEntityFields | 'deleteCloudinaryImage'>,
  ): KulImage {
    const image = new KulImage();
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
