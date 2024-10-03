import {
  Injectable,
  InternalServerErrorException,
  NotAcceptableException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindOneOptions, Repository } from "typeorm";
import { UpdateImageDto } from "@app/dto/update-image.dto";
import { KulImage } from "@app/entities/kul-image.entity";
import { CloudinaryService } from "@app/vendors/cloudinary";
import { CreateImageDto, CreateImagesDto } from "@app/dto/create-image.dto";
import {
  FindImagesQueryDto,
  FindManyImagesDto,
} from "@app/dto/find-images-query.dto";
import { getPaginationResult } from "@app/utils";
import { ShopImageDto } from "@app/dto/shop-image.dto";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { Shop } from "@app/entities/shop.entity";

@Injectable()
export class ImagesService {
  constructor(
    @InjectRepository(KulImage)
    private readonly repo: Repository<KulImage>,
    private readonly cloudinaryService: CloudinaryService,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async findAll(params: FindImagesQueryDto): Promise<FindManyImagesDto> {
    const { offset = 0, limit = 10 } = params;

    const [data, total] = await getPaginationResult<KulImage>({
      repo: this.repo,
      params,
      queryFields: ["keywords", "alt"],
      filters: {
        ownerType: params.ownerType,
      },
    });

    return { data, total, offset, limit };
  }

  async getOwnShopImages(user: ActiveUserData): Promise<ShopImageDto[]> {
    return this.dbTransactionService.runInTransaction(async (runner) => {
      const shop = await runner.manager.findOne(Shop, {
        where: { user: { id: user.sub } },
        relations: { images: true },
        select: {
          id: true,
          coverId: true,
          images: ShopImageDto.Select,
        },
      });
      if (!shop) throw new NotAcceptableException("User shop not found");
      const images = (shop.images ?? []).map((i) =>
        ShopImageDto.fromEntity(i, shop),
      );
      return images;
    });
  }

  findOneById(
    id: number,
    options?: FindOneOptions<KulImage>,
  ): Promise<KulImage | null> {
    return this.repo.findOne({
      ...options,
      where: { id, ...options?.where },
    });
  }

  findOneByShopId(id: number, shopId: string): Promise<KulImage | null> {
    return this.repo.findOne({
      where: { id, shop: { id: shopId } },
    });
  }

  async create(createImageDto: CreateImageDto): Promise<KulImage> {
    const { file, ...rest } = createImageDto;
    const { public_id, secure_url } =
      await this.cloudinaryService.uploadFile(file);
    const image = this.repo.create({
      url: secure_url,
      publicId: public_id,
      ...rest,
    });
    return this.repo.save(image);
  }

  async createMultiple(createImagesDto: CreateImagesDto): Promise<KulImage[]> {
    const { files, ...rest } = createImagesDto;
    const images: KulImage[] = [];
    try {
      for (const file of files) {
        const uploadedImage = await this.cloudinaryService.uploadFile(file);
        images.push(
          KulImage.create({
            url: uploadedImage.secure_url,
            publicId: uploadedImage.public_id,
            ...rest,
          }),
        );
      }
    } catch (err) {
      if (images.length) {
        const publicIds = images.map((image) => image.publicId!);
        await this.removeUploadedFiles(publicIds);
      }
    }
    return this.repo.save(images);
  }

  async update(id: number, updateImageDto: UpdateImageDto): Promise<KulImage> {
    const image = await this.repo.findOneBy({ id });
    if (!image) throw new NotFoundException();
    const updatedImage = this.repo.merge(image, updateImageDto);
    return this.repo.save(updatedImage);
  }

  async remove(id: number): Promise<void> {
    const image = await this.repo.findOneBy({ id });
    if (!image) throw new NotFoundException();
    await this.repo.remove(image);
    return;
  }

  async removeUploadedFiles(publicIds: string[]): Promise<void> {
    try {
      await this.cloudinaryService.deleteFiles(publicIds);
    } catch (err) {
      throw new InternalServerErrorException(err);
    }
  }
}
