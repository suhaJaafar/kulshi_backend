import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateArchiveDto } from './dto/create-archive.dto';
import { UpdateArchiveDto } from './dto/update-archive.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Archive } from './entities/archive.entity';
import { Repository } from 'typeorm';
import { SupportedLanguages } from '../common/enum';

@Injectable()
export class ArchivesService {
  constructor(
    @InjectRepository(Archive)
    private readonly archiveRepository: Repository<Archive>,
  ) {}

  create(createArchiveDto: CreateArchiveDto): Promise<Archive> {
    const newArchive = this.archiveRepository.create(createArchiveDto);
    return this.archiveRepository.save(newArchive);
  }

  findAll(): Promise<Archive[]> {
    return this.archiveRepository.find({
      order: { id: 'ASC' },
      select: {
        id: true,
        name: true,
        slug: true,
        lang: true,
        updatedAt: true,
        createdAt: true,
      },
    });
  }

  async findOne(id: number): Promise<Archive> {
    const archive = await this.archiveRepository.findOneBy({ id });
    if (!archive) throw new NotFoundException();
    return archive;
  }

  async findOneBySlug(
    slug: string,
    lang: SupportedLanguages,
  ): Promise<Archive> {
    const archive = await this.archiveRepository.findOneBy({ slug, lang });
    if (!archive) throw new NotFoundException();
    return archive;
  }

  async update(
    id: number,
    updateArchiveDto: UpdateArchiveDto,
  ): Promise<Archive> {
    const archive = await this.findOne(id);
    if (!archive) throw new NotFoundException();
    const updatedArchive = this.archiveRepository.merge(
      archive,
      updateArchiveDto,
    );
    return this.archiveRepository.save(updatedArchive);
  }

  async remove(id: number): Promise<void> {
    const archive = await this.findOne(id);
    if (!archive) throw new NotFoundException();
    await this.archiveRepository.delete(id);
    return;
  }
}
