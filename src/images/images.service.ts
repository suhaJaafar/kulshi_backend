import { Injectable, NotFoundException } from '@nestjs/common';
import { UpdateImageDto } from './dto/update-image.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Image } from './entities/image.entity';
import { Repository } from 'typeorm';
import { ImageOwnerType } from './enums';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { CreateImageDto } from './dto/create-image.dto';

@Injectable()
export class ImagesService {
  constructor(
    @InjectRepository(Image)
    private readonly imageRepository: Repository<Image>,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  findAll(ownerType: ImageOwnerType): Promise<Image[]> {
    return this.imageRepository.find({ where: { ownerType } });
  }

  findOneById(id: number): Promise<Image | null> {
    return this.imageRepository.findOneBy({ id });
  }

  async create(createImageDto: CreateImageDto): Promise<Image> {
    const { file, ...rest } = createImageDto;
    const { public_id, url } = await this.cloudinaryService.uploadFile(file);
    const image = this.imageRepository.create({
      url,
      publicId: public_id,
      ...rest,
    });
    return this.imageRepository.save(image);
  }

  async update(id: number, updateImageDto: UpdateImageDto): Promise<Image> {
    const image = await this.imageRepository.findOneBy({ id });
    if (!image) throw new NotFoundException();
    const updatedImage = this.imageRepository.merge(image, updateImageDto);
    return this.imageRepository.save(updatedImage);
  }

  async remove(id: number): Promise<void> {
    const image = await this.imageRepository.findOneBy({ id });
    if (!image) throw new NotFoundException();
    await this.imageRepository.remove(image);
    if (image.publicId) {
      await this.cloudinaryService.deleteFile(image.publicId);
    }
    return;
  }
}
