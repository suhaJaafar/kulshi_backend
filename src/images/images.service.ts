import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateImageDto } from './dto/create-image.dto';
import { UpdateImageDto } from './dto/update-image.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Image } from './entities/image.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ImagesService {
  constructor(
    @InjectRepository(Image)
    private readonly imageRepository: Repository<Image>,
  ) {}

  findAll(): Promise<Image[]> {
    return this.imageRepository.find();
  }

  findOneById(id: number): Promise<Image | null> {
    return this.imageRepository.findOneBy({ id });
  }

  create(createImageDto: CreateImageDto): Promise<Image> {
    const image = this.imageRepository.create(createImageDto);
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
    return;
  }
}
