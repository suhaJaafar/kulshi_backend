import {
  ConflictException,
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
import { CloudinaryResponse } from '../cloudinary/interfaces/cloudinary-response';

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
  ) {}

  async create(createBannerDto: CreateBannerDto): Promise<Banner> {
    const { cover: coverImage, ...rest } = createBannerDto;

    let uploadedImage: CloudinaryResponse | undefined;

    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          // Create banner
          const newBanner = this.bannerRepository.create(rest);
          // Upload cover image to Cloudinary
          uploadedImage = await this.cloudinaryService.uploadFile(coverImage);
          // Create cover image
          const cover = new Image();
          cover.url = uploadedImage.url;
          cover.ownerType = ImageOwnerType.BANNER;
          cover.publicId = uploadedImage.public_id;
          // Assign cover image to banner
          newBanner.cover = cover;
          // Save everything
          return await queryRunner.manager.save(newBanner);
        },
      );
    } catch (err) {
      if (uploadedImage) {
        // Delete uploaded image from Cloudinary
        await this.cloudinaryService.deleteFile(uploadedImage.publicId);
      }
      const pgUniqueViolationCode = '23505';
      if (err.code === pgUniqueViolationCode) {
        throw new ConflictException();
      }
      throw new InternalServerErrorException();
    }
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
    if (!banner) {
      throw new NotFoundException('Banner not found');
    }
    return banner;
  }

  async updateBanner(
    id: number,
    { cover, ...updateBannerDto }: UpdateBannerDto,
  ): Promise<Banner> {
    const banner = await this.findOneById(id);
    if (!banner) {
      throw new NotFoundException('Banner not found');
    }

    let oldCover: Image;
    let uploadedImage: CloudinaryResponse;

    // return this.bannerRepository.save({ ...banner, ...updatedBanner });
    return await this.dbTransactionService
      .runInTransaction(async (queryRunner) => {
        /** Merge the new DTO with the old banner */
        const updatedBanner = this.bannerRepository.merge(
          banner,
          updateBannerDto,
        );

        /** Upload new cover image to Cloudinary */
        if (cover) {
          uploadedImage = await this.cloudinaryService.uploadFile(cover);
          /** Create new cover image */
          const newCover = new Image();
          newCover.url = uploadedImage.url;
          newCover.ownerType = ImageOwnerType.BANNER;
          newCover.publicId = uploadedImage.public_id;
          /** Save a reference to the old cover image in case of failure */
          oldCover = banner.cover;
          /** Assign new cover image to banner */
          updatedBanner.cover = newCover;
        }
        /** Save everything */
        return queryRunner.manager.save(updatedBanner);
      })
      .then(async (banner) => {
        /** Operation succeeded. Delete old cover image from Cloudinary */
        if (oldCover?.publicId) {
          await this.cloudinaryService.deleteFile(oldCover.publicId);
        }
        return banner;
      })
      .catch(async (err) => {
        /** Operation failed. Delete newly uploaded cover image from Cloudinary */
        if (uploadedImage?.publicId) {
          await this.cloudinaryService.deleteFile(uploadedImage.publicId);
        }
        return err;
      });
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
    if (!banner) {
      throw new NotFoundException('Banner not found');
    }

    const image = banner.cover;
    const cloudinaryPublicId = image?.publicId;
    await this.bannerRepository.remove(banner);

    if (image) {
      const imageRepository = this.connection.getRepository(Image);
      await imageRepository.remove(image);

      if (cloudinaryPublicId) {
        await this.cloudinaryService.deleteFile(cloudinaryPublicId);
      }
    }

    return;
  }
}
