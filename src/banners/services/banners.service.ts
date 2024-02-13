import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { Repository } from "typeorm";
import { CreateBannerDto } from "@app/dto/create-banner.dto";
import { KulImage } from "@app/entities/kul-image.entity";
import { Banner } from "@app/entities/banner.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { UpdateBannerDto } from "@app/dto/update-banner.dto";
import { ImageOwnerType } from "@app/enums";
import {
  FindBannersQueryDto,
  FindManyBannersDto,
} from "@app/dto/find-banners-query.dto";
import { getPaginationResult } from "@app/utils";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { CloudinaryService } from "@app/vendors/cloudinary";
import { FindBannersQueryForAdminDto } from "@app/dto/find-banners-query-for-admin.dto";

@Injectable()
export class BannersService {
  private readonly logger = new Logger(BannersService.name);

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
      this.logger.error(error);
      throw new InternalServerErrorException("Failed to upload image");
    }

    newBanner.cover = KulImage.create({
      ownerType: ImageOwnerType.BANNER,
      url: uploadedImage.url,
      publicId: uploadedImage.publicId,
    });

    // Try to save all changes
    try {
      return await this.bannerRepository.save(newBanner);
    } catch (error) {
      this.logger.error(error);
      // Delete uploaded image if failed to save banner
      if (uploadedImage) {
        await this.cloudinaryService.deleteFile(uploadedImage.publicId);
      }
      throw new InternalServerErrorException("Failed to create banner");
    }
  }

  /** Find all banners for admin */
  async findAllForAdmin(
    params: FindBannersQueryForAdminDto,
  ): Promise<FindManyBannersDto> {
    const { offset = 0, limit = 10 } = params;

    const [data, total] = await getPaginationResult<Banner>({
      repo: this.bannerRepository,
      params,
      queryFields: ["title", "summary"],
      filters: {
        active: params.active,
      },
      customQuery: (query) => {
        if (params.current) {
          const currentDate = new Date();
          query.andWhere("query.active = true");
          query.andWhere("query.startAt <= :currentDate", { currentDate });
          query.andWhere("query.expireAt >= :currentDate", { currentDate });
        }
      },
    });

    return { data, total, offset, limit };
  }

  async findAll(params: FindBannersQueryDto): Promise<FindManyBannersDto> {
    const { offset = 0, limit = 10 } = params;

    const [data, total] = await getPaginationResult<Banner>({
      repo: this.bannerRepository,
      params,
      queryFields: ["title", "summary"],
      filters: {
        active: true,
      },
      customQuery: (query) => {
        if (params.current) {
          const currentDate = new Date();
          query.andWhere("query.active = true");
          query.andWhere("query.startAt <= :currentDate", { currentDate });
          query.andWhere("query.expireAt >= :currentDate", { currentDate });
        }
      },
    });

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
        this.logger.error(error);
        throw new InternalServerErrorException("Failed to upload image");
      }
      banner.cover = KulImage.create({
        ownerType: ImageOwnerType.BANNER,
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
      this.logger.error(error);
      // Delete uploaded image if failed to save banner
      if (uploadedImage) {
        await this.cloudinaryService.deleteFile(uploadedImage.publicId);
      }
      throw new InternalServerErrorException("Failed to update banner");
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
