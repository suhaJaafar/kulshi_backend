import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { DbTransactionService } from '../common/services/db-transaction/db-transaction.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { CreateBannerDto } from './dto/create-banner.dto';
import { Image } from '../images/entities/image.entity';
import { Banner } from './entities/banner.entity';
import {
  DeepPartial,
  FindManyOptions,
  FindOneOptions,
  Repository,
} from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { BannerStatus } from './enums';
import { UpdateBannerDto } from './dto/update-banner.dto';
import { UploadedFile } from '@nestjs/common';
import { ImageOwnerType } from '../images/enums';
import { CronJob } from 'cron';

@Injectable()
export class BannersService {
  constructor(
    private readonly dbTransactionService: DbTransactionService,
    private readonly cloudinaryService: CloudinaryService,
    @InjectRepository(Banner)
    private readonly bannerRepository: Repository<Banner>,
  ) {}

  async create(
    createBannerDto: CreateBannerDto,
    coverImage: Express.Multer.File,
  ): Promise<Banner> {
    const {
      title,
      summary,
      content,
      bannerStatus,
      startDate,
      expireDate,
      ownerType,
    } = createBannerDto;
    try {
      const result = await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          let coverImageUrl: string;
          try {
            const uploadedCoverImage = await this.cloudinaryService.uploadFile(
              coverImage,
            );
            coverImageUrl = uploadedCoverImage.url;
          } catch (err) {
            console.error(err);
            throw new InternalServerErrorException(
              'Failed to upload cover image',
            );
          }

          const newBanner = new Banner();
          newBanner.title = title;
          newBanner.summary = summary;
          newBanner.content = content;
          newBanner.bannerStatus = bannerStatus;
          newBanner.startDate = startDate;
          newBanner.expireDate = expireDate;

          const coverImageEntity = new Image();
          coverImageEntity.url = coverImageUrl;
          coverImageEntity.ownerType = ownerType as ImageOwnerType;
          newBanner.cover = coverImageEntity;

          newBanner.cover = coverImageEntity;

          const savedBanner = await queryRunner.manager.save(newBanner);

          return savedBanner;
        },
      );

      return result;
    } catch (err) {
      console.error(err);
      throw new InternalServerErrorException('Failed to create banner');
    }
  }

  async findAll(activeOnly = false): Promise<Banner[]> {
    const findOptions: FindManyOptions<Banner> = {
      relations: ['cover'],
    };

    if (activeOnly) {
      findOptions.where = {
        bannerStatus: BannerStatus.ACTIVE,
      };
    }

    return this.bannerRepository.find(findOptions);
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
    updateBannerDto: UpdateBannerDto,
    coverImage: Express.Multer.File,
  ): Promise<Banner> {
    const banner = await this.findOneById(id);
    if (!banner) {
      throw new NotFoundException('Banner not found');
    }

    let coverImageUrl: string;
    try {
      const uploadedCoverImage = await this.cloudinaryService.uploadFile(
        coverImage,
      );
      coverImageUrl = uploadedCoverImage.url;
    } catch (err) {
      console.error(err);
      throw new InternalServerErrorException('Failed to upload cover image');
    }

    const updatedBanner: DeepPartial<Banner> = {
      ...updateBannerDto,
      cover: {
        url: coverImageUrl,
        ownerType: updateBannerDto.ownerType, // i added this line of code because without it , is alwayes read null value of onerType !!
      },
    };

    return this.bannerRepository.save({ ...banner, ...updatedBanner });
  }

  async updateStatus(): Promise<void> {
    const banners = await this.findAll(true);
    const currentDate = new Date();

    for (const banner of banners) {
      const expireDate = banner.expireDate;

      if (
        expireDate <= currentDate &&
        banner.bannerStatus === BannerStatus.ACTIVE
      ) {
        banner.bannerStatus = BannerStatus.INACTIVE;
        await this.bannerRepository.save(banner);
      }
    }
  }

  async deleteBanner(id: number): Promise<void> {
    const banner = await this.findOneById(id);
    if (!banner) {
      throw new NotFoundException('Banner not found');
    }

    try {
      await this.dbTransactionService.runInTransaction(async (queryRunner) => {
        await queryRunner.manager.remove(banner);
      });
    } catch (err) {
      console.error(err);
      throw new InternalServerErrorException('Failed to delete banner');
    }
  }
}
