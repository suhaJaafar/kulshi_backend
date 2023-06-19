import {
    BadRequestException,
    ConflictException,
    Injectable,
    InternalServerErrorException,
    NotFoundException,
  } from '@nestjs/common';
  import { CreateCategoryDto } from './dto/create-category.dto';
  import { UpdateCategoryDto } from './dto/update-category.dto';
  import { Category } from './entities/category.entity';
  import { InjectRepository } from '@nestjs/typeorm';
  import { Repository } from 'typeorm';
  import { Image } from '../images/entities/image.entity';

  @Injectable()
  export class CategoriesService {
    constructor(
      @InjectRepository(Category)
      private categoryRepository: Repository<Category>,
      @InjectRepository(Image)
      private imageRepository: Repository<Image>,
    ) {}

    findAll(): Promise<Category[]> {
      return this.categoryRepository.find({ relations: ['image'] });
    }

    async findOneById(id: number): Promise<Category> {
      const category = await this.categoryRepository.findOne({
        where: { id },
        relations: ['image'],
      });
      if (!category) throw new NotFoundException();
      return category;
    }

    async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
      const { imageId, ...rest } = createCategoryDto;

      const image = await this.imageRepository.findOne({
        where: { id: imageId },
      });
      if (!image) {
        throw new BadRequestException('Image not found');
      }

      const newCategory = this.categoryRepository.create({
        ...rest,
        images: [image],
      });

      try {
        return await this.categoryRepository.save(newCategory);
      } catch (err) {
        const pgUniqueViolationCode = '23505';
        if (err.code === pgUniqueViolationCode) {
          throw new ConflictException();
        }
        throw new InternalServerErrorException();
      }
    }

    async updateById(
      id: number,
      updateCategoryDto: UpdateCategoryDto,
    ): Promise<Category> {
      const category = await this.findOneById(id);
      if (!category) throw new NotFoundException();
      const updatedCategory = this.categoryRepository.merge(
        category,
        updateCategoryDto,
      );
      return this.categoryRepository.save(updatedCategory);
    }

    async removeById(id: number): Promise<void> {
      const category = await this.findOneById(id);
      if (!category) throw new NotFoundException();
      await this.categoryRepository.remove(category);
      return;
    }
  }
