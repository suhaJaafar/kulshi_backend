import { Injectable, NotFoundException } from "@nestjs/common";
import { UpdateImageDto } from "./dto/update-image.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { KulImage } from "./entities/kul-image.entity";
import { FindOneOptions, Repository } from "typeorm";
import { CloudinaryService } from "../external-vendors/cloudinary/cloudinary.service";
import { CreateImageDto } from "./dto/create-image.dto";
import {
  FindImagesQueryDto,
  FindManyImagesDto,
} from "./dto/find-images-query.dto";
import { getPaginationResult } from "../common/utils/pagination.util";

@Injectable()
export class ImagesService {
  constructor(
    @InjectRepository(KulImage)
    private readonly imageRepository: Repository<KulImage>,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  async findAll(params: FindImagesQueryDto): Promise<FindManyImagesDto> {
    const { offset = 0, limit = 10 } = params;

    const [data, total] = await getPaginationResult<KulImage>({
      repo: this.imageRepository,
      params,
      queryFields: ["keywords", "alt"],
      filters: {
        ownerType: params.ownerType,
      },
    });

    return { data, total, offset, limit };
  }

  findOneById(
    id: number,
    options?: FindOneOptions<KulImage>,
  ): Promise<KulImage | null> {
    return this.imageRepository.findOne({ where: { id }, ...options });
  }

  findOneByShopId(id: number, shopId: string): Promise<KulImage | null> {
    return this.imageRepository.findOne({
      where: { id, shop: { id: shopId } },
    });
  }

  async create(createImageDto: CreateImageDto): Promise<KulImage> {
    const { file, ...rest } = createImageDto;
    const { public_id, url } = await this.cloudinaryService.uploadFile(file);
    const image = this.imageRepository.create({
      url,
      publicId: public_id,
      ...rest,
    });
    return this.imageRepository.save(image);
  }

  async update(id: number, updateImageDto: UpdateImageDto): Promise<KulImage> {
    const image = await this.imageRepository.findOneBy({ id });
    if (!image) throw new NotFoundException();
    const updatedImage = this.imageRepository.merge(image, updateImageDto);
    return this.imageRepository.save(updatedImage);
  }

  async remove(id: number): Promise<void> {
    const image = await this.imageRepository.findOneBy({ id });
    if (!image) throw new NotFoundException();
    await this.imageRepository.remove(image);
    return;
  }
}
