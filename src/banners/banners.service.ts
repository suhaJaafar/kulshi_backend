import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { DbTransactionService } from '../common/services/db-transaction';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { CreateBannerDto } from './dto/create-banner.dto';
import { KulImage } from '../images/entities/kul-image.entity';
import { Banner } from './entities/banner.entity';
import { Raw, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UpdateBannerDto } from './dto/update-banner.dto';
import { ImageOwnerType } from '../images/enums';
import { CloudinaryResponse } from '../cloudinary/interfaces/cloudinary-response';
import {
  FindBannersQueryDto,
  FindManyBannersDto,
} from './dto/find-banners-query.dto';
import { getPaginationOptions } from '../common/utils/pagination.util';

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
  ) {}

  /** Create new banner */
  async create({ file, ...createBannerDto }: CreateBannerDto): Promise<Banner> {
    const newBanner = Banner.create(createBannerDto);
    let uploadedImage: CloudinaryResponse | undefined;

    // Try to upload image to cloudinary
    try {
      uploadedImage = await this.cloudinaryService.uploadFile(file);
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException('Failed to upload image');
    }

    newBanner.cover = KulImage.create({
      ownerType: ImageOwnerType.SERVICE,
      url: uploadedImage.url,
      publicId: uploadedImage.publicId,
    });

    // Try to save all changes
    try {
      return await this.bannerRepository.save(newBanner);
    } catch (error) {
      console.error(error);
      // Delete uploaded image if failed to save banner
      if (uploadedImage) {
        await this.cloudinaryService.deleteFile(uploadedImage.publicId);
      }
      throw new InternalServerErrorException('Failed to create banner');
    }
  }

  /** Find all banners */
  async findAll(params: FindBannersQueryDto): Promise<FindManyBannersDto> {
    const { offset = 0, limit = 10 } = params;
    const options = getPaginationOptions<Banner>(params);

    /**
     * Current running banners
     * This includes active banners that have started but not expired yet
     */
    if (params.current) {
      const currentDate = new Date();
      options.where = {
        ...options.where,
        active: true,
        startAt: Raw((alias) => `${alias} <= :currentDate`, { currentDate }),
        expireAt: Raw((alias) => `${alias} >= :currentDate`, { currentDate }),
      };
    }

    /** Active or inactive banners */
    if (params.active) {
      options.where = {
        ...options.where,
        active: params.active,
      };
    }

    const [data, total] = await this.bannerRepository.findAndCount(options);

    options.skip = offset;
    options.take = limit;

    return { data, total, offset, limit };
  }

  /** Find one banner by ID */
  async findOneById(id: number): Promise<Banner | null> {
    return this.bannerRepository.findOneBy({ id });
  }

  /** Update banner and its cover image */
  async updateBanner(
    id: number,
    { file, ...updateBannerDto }: UpdateBannerDto,
  ): Promise<Banner> {
    let banner = await this.bannerRepository.findOneBy({ id });
    if (!banner) throw new NotFoundException();

    banner = this.bannerRepository.merge(banner, updateBannerDto);

    let imageToDelete: KulImage | undefined;
    let uploadedImage: CloudinaryResponse | undefined;
    if (file) {
      imageToDelete = banner.cover;
      try {
        uploadedImage = await this.cloudinaryService.uploadFile(file);
      } catch (error) {
        console.error(error);
        throw new InternalServerErrorException('Failed to upload image');
      }
      banner.cover = KulImage.create({
        ownerType: ImageOwnerType.SERVICE,
        url: uploadedImage.url,
        publicId: uploadedImage.publicId,
      });
    }

    try {
      return this.dbTransactionService.runInTransaction(async (runner) => {
        banner = await this.bannerRepository.save(banner as Banner);

        // Delete old image
        if (imageToDelete) await runner.manager.remove(imageToDelete);

        return banner;
      });
    } catch (error) {
      console.error(error);
      // Delete uploaded image if failed to save banner
      if (uploadedImage) {
        await this.cloudinaryService.deleteFile(uploadedImage.publicId);
      }
      throw new InternalServerErrorException('Failed to update banner');
    }
  }

  /** Delete banner and its cover image */
  async deleteBanner(id: number): Promise<void> {
    const banner = await this.findOneById(id);
    if (!banner) throw new NotFoundException();
    await this.bannerRepository.remove(banner);
    return;
  }

  /** Update status for all banners based on their start and expire date */
  async updateStatusForAllBasedOnExpiry(): Promise<void> {
    const banners = await this.bannerRepository.findBy({ active: true });
    const currentDate = new Date();

    banners.forEach((banner) => {
      if (banner.expireAt <= currentDate) {
        banner.active = false;
      }
    });
  }
}
