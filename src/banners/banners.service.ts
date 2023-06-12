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
import { FindOneOptions, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { BannerStatus } from './enums';
import { UpdateBannerDto } from './dto/update-banner.dto';
import { UploadedFile } from '@nestjs/common';
import { ImageOwnerType } from '../images/enums';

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

          // Create an Image entity for the cover image
          const coverImageEntity = new Image();
          coverImageEntity.url = coverImageUrl;
          coverImageEntity.ownerType = ownerType as ImageOwnerType;
          newBanner.cover = coverImageEntity;

          newBanner.cover = coverImageEntity;

          // Save the banner in the database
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

  async findAll(): Promise<Banner[]> {
    return this.bannerRepository.find({ relations: ['cover'] });
  }

  async findActive(): Promise<Banner[]> {
    return this.bannerRepository.find({
      where: {
        bannerStatus: BannerStatus.ACTIVE,
      },
      relations: ['cover'],
    });
  }

  async findOneById(id: string): Promise<Banner> {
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
}
