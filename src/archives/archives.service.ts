import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateArchiveDto } from './dto/create-archive.dto';
import { UpdateArchiveDto } from './dto/update-archive.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Archive } from './entities/archive.entity';
import { Repository } from 'typeorm';
import { SupportedLanguages } from '../common/enums';
import { FindArchivesQueryDto } from './dto/find-archives-query.dto';
import { getPaginationOptions } from '../common/utils/pagination.util';

@Injectable()
export class ArchivesService {
  constructor(
    @InjectRepository(Archive)
    private readonly archiveRepository: Repository<Archive>,
  ) {}

  /** Create a new archive */
  create(createArchiveDto: CreateArchiveDto): Promise<Archive> {
    const newArchive = Archive.create(createArchiveDto);
    return this.archiveRepository.save(newArchive);
  }

  /** Find all archives */
  async findAll(
    params: FindArchivesQueryDto = {},
  ): Promise<FindManyResponse<Archive>> {
    const { offset = 0, limit = 10 } = params;
    const options = getPaginationOptions<Archive>(params);
    const [data, total] = await this.archiveRepository.findAndCount(options);

    options.skip = offset;
    options.take = limit;

    return { data, total, offset, limit };
  }

  /** Find one archive by ID */
  findOneById(id: number): Promise<Archive | null> {
    return this.archiveRepository.findOneBy({ id });
  }

  /** Find one archive by slug */
  findOneBySlug(
    slug: string,
    lang: SupportedLanguages,
  ): Promise<Archive | null> {
    return this.archiveRepository.findOneBy({ slug, lang });
  }

  /** Update an archive */
  async update(
    id: number,
    updateArchiveDto: UpdateArchiveDto,
  ): Promise<Archive> {
    const archive = await this.findOneById(id);
    if (!archive) throw new NotFoundException();
    const updatedArchive = this.archiveRepository.merge(
      archive,
      updateArchiveDto,
    );
    return this.archiveRepository.save(updatedArchive);
  }

  /** Remove an archive */
  async remove(id: number): Promise<void> {
    const archive = await this.findOneById(id);
    if (!archive) throw new NotFoundException();
    await this.archiveRepository.delete(id);
    return;
  }
}
