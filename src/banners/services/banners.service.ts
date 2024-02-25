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
import { GetBannerDto } from "@app/dto/get-banner.dto";
import { GetBannersDto } from "@app/dto/get-banners.dto";

@Injectable()
export class BannersService {
  private readonly logger = new Logger(BannersService.name);

  constructor(
    private readonly dbTransactionService: DbTransactionService,
    private readonly cloudinaryService: CloudinaryService,
    @InjectRepository(Banner)
    private readonly repo: Repository<Banner>,
  ) {}

  /** Create new banner */
  async create({
    file,
    ...createBannerDto
  }: CreateBannerDto): Promise<GetBannerDto> {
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
      const savedBanner = await this.repo.save(newBanner);
      return GetBannerDto.fromEntity(savedBanner);
    } catch (error) {
      this.logger.error(error);
      // Delete uploaded image if failed to save banner
      if (uploadedImage) {
        await this.cloudinaryService.deleteFile(uploadedImage.publicId);
      }
      throw new InternalServerErrorException("Failed to create banner");
    }
  }

  async findAll(params: FindBannersQueryDto): Promise<FindManyBannersDto> {
    const { offset = 0, limit = 10 } = params;

    const [data, total] = await getPaginationResult<GetBannersDto>({
      repo: this.repo,
      select: GetBannersDto.Select,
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
  async findOneById(id: number): Promise<GetBannerDto | null> {
    return this.repo.findOne({
      where: { id },
      relations: GetBannerDto.Relations,
      select: GetBannerDto.Select,
    });
  }

  /** Update banner and its cover image */
  async updateBanner(
    id: number,
    { file, ...updateBannerDto }: UpdateBannerDto,
  ): Promise<GetBannerDto> {
    let banner = await this.repo.findOne({
      where: { id },
      relations: GetBannerDto.Relations,
    });
    if (!banner) throw new NotFoundException();

    banner = this.repo.merge(banner, updateBannerDto);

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
        banner = await this.repo.save(banner as Banner);

        // Delete old image
        if (imageToDelete) await runner.manager.remove(imageToDelete);

        return GetBannerDto.fromEntity(banner);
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
    const banner = await this.repo.findOneBy({ id });
    if (!banner) throw new NotFoundException();
    await this.repo.remove(banner);
    return;
  }

  /** Update status for all banners based on their start and expire date */
  async updateStatusForAllBasedOnExpiry(): Promise<void> {
    const banners = await this.repo.findBy({ active: true });
    const currentDate = new Date();

    banners.forEach((banner) => {
      if (banner.expireAt <= currentDate) {
        banner.active = false;
      }
    });
  }
}
