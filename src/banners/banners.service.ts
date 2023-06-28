import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { DbTransactionService } from '../common/services/db-transaction';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { CreateBannerDto } from './dto/create-banner.dto';
import { Image } from '../images/entities/image.entity';
import { Banner } from './entities/banner.entity';
import { Connection, FindOneOptions, Raw, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UpdateBannerDto } from './dto/update-banner.dto';
import { ImageOwnerType } from '../images/enums';
import { ImagesService } from '../images/images.service';

export interface FindAllOptions {
  active?: boolean;
  current?: boolean;
}

@Injectable()
export class BannersService {
  constructor(
    private readonly dbTransactionService: DbTransactionService,
    private readonly cloudinaryService: CloudinaryService,
    @InjectRepository(Banner)
    private readonly bannerRepository: Repository<Banner>,
    private connection: Connection,
    private readonly imageService: ImagesService,
  ) {}

  async create(createBannerDto: CreateBannerDto): Promise<Banner> {
    const newBanner = this.bannerRepository.create(createBannerDto);
    return await this.bannerRepository.save(newBanner);
  }

  async updateBannerImage(
    id: number,
    image: Express.Multer.File,
  ): Promise<Banner> {
    const banner = await this.findOneById(id);
    if (!banner) throw new NotFoundException();

    const uploadedImage = await this.cloudinaryService.uploadFile(image);
    let updatedBanner: Banner = banner;

    try {
      await this.dbTransactionService.runInTransaction(async (queryRunner) => {
        // Remove old cover image
        if (banner.cover) {
          const imageToDelete = banner.cover;
          banner.cover = undefined;
          updatedBanner = await queryRunner.manager.save(banner);
          await queryRunner.manager.remove(imageToDelete);
        }

        // Create a new cover image
        banner.cover = Image.create({
          url: uploadedImage.url,
          ownerType: ImageOwnerType.BANNER,
          publicId: uploadedImage.public_id,
        });

        updatedBanner = await queryRunner.manager.save(banner);
      });
    } catch (err) {
      if (uploadedImage) {
        // Delete uploaded image from Cloudinary
        await this.cloudinaryService.deleteFile(uploadedImage.publicId);
      }
      throw new InternalServerErrorException();
    }
    return updatedBanner;
  }

  async findAll({ active, current }: FindAllOptions = {}): Promise<Banner[]> {
    const relations: string[] = ['cover'];

    /**
     * Current running banners
     * This includes active banners that have started but not expired yet
     */
    if (current) {
      const currentDate = new Date();
      return this.bannerRepository.find({
        relations,
        where: {
          active: true,
          startAt: Raw((alias) => `${alias} <= :currentDate`, { currentDate }),
          expireAt: Raw((alias) => `${alias} >= :currentDate`, { currentDate }),
        },
      });
    }

    /** Active or inactive banners */
    if (active !== undefined) {
      return this.bannerRepository.find({
        relations,
        where: { active },
      });
    }

    /** Return all banners */
    return this.bannerRepository.find({ relations });
  }

  async findOneById(id: number): Promise<Banner> {
    const options: FindOneOptions<Banner> = {
      where: { id },
      relations: ['cover'],
    };

    const banner = await this.bannerRepository.findOne(options);
    if (!banner) throw new NotFoundException('Banner not found');
    return banner;
  }

  async updateBanner(
    id: number,
    updateBannerDto: UpdateBannerDto,
  ): Promise<Banner> {
    const banner = await this.findOneById(id);
    if (!banner) {
      throw new NotFoundException('Banner not found');
    }

    const updatedBanner = this.bannerRepository.merge(banner, updateBannerDto);
    return await this.bannerRepository.save(updatedBanner);
  }

  async updateStatusForAll(): Promise<void> {
    const banners = await this.findAll({ active: true });
    const currentDate = new Date();

    for (const banner of banners) {
      const expireDate = banner.expireAt;

      if (expireDate <= currentDate && banner.active) {
        banner.active = false;
        await this.bannerRepository.save(banner);
      }
    }
  }

  async deleteBanner(id: number): Promise<void> {
    const banner = await this.findOneById(id);
    if (!banner) throw new NotFoundException('Banner not found');
    await this.dbTransactionService.runInTransaction(async (queryRunner) => {
      const cover = banner.cover;
      await queryRunner.manager.remove(banner);
      if (cover) {
        await queryRunner.manager.remove(cover);
      }
    });
    return;
  }

  async deleteBannerImage(id: number): Promise<void> {
    const banner = await this.findOneById(id);
    // There is no image to delete
    if (!banner.cover) return;

    const imageToDelete = banner.cover;
    banner.cover = null;

    await this.dbTransactionService.runInTransaction(async (queryRunner) => {
      await queryRunner.manager.save(banner);
      await queryRunner.manager.remove(imageToDelete);
    });
  }
}
