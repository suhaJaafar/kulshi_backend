import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CreateArchiveDto } from "@app/dto/create-archive.dto";
import { UpdateArchiveDto } from "@app/dto/update-archive.dto";
import { Archive } from "@app/entities/archive.entity";
import { SupportedLanguages } from "@app/enums";
import { FindArchivesQueryDto } from "@app/dto/find-archives-query.dto";
import { getPaginationResult } from "@app/utils";
import { GetArchiveDto } from "@app/dto/get-archive.dto";
import { GetArchivesDto } from "@app/dto/get-archives.dto";

@Injectable()
export class ArchivesService {
  constructor(
    @InjectRepository(Archive)
    private readonly repo: Repository<Archive>,
  ) {}

  async create(createArchiveDto: CreateArchiveDto): Promise<GetArchiveDto> {
    const newArchive = Archive.create(createArchiveDto);
    const savedArchive = await this.repo.save(newArchive);
    return GetArchiveDto.fromArchive(savedArchive);
  }

  async findAll(
    params: FindArchivesQueryDto = {},
  ): Promise<FindManyResponse<GetArchivesDto>> {
    const { offset = 0, limit = 10 } = params;

    const [data, total] = await getPaginationResult<GetArchivesDto>({
      repo: this.repo,
      params,
      queryFields: ["name", "slug"],
      select: GetArchivesDto.Select,
    });

    return { data, total, offset, limit };
  }

  findOneById(id: number): Promise<GetArchiveDto | null> {
    return this.repo.findOne({
      where: { id },
      select: GetArchiveDto.Select,
    });
  }

  findOneBySlug(
    slug: string,
    lang: SupportedLanguages,
  ): Promise<GetArchiveDto | null> {
    return this.repo.findOne({
      where: { slug, lang },
      select: GetArchiveDto.Select,
    });
  }

  async update(
    id: number,
    updateArchiveDto: UpdateArchiveDto,
  ): Promise<GetArchiveDto> {
    const archive = await this.repo.findOneBy({ id });
    if (!archive) throw new NotFoundException();
    const updatedArchive = this.repo.merge(archive, updateArchiveDto);
    const savedArchive = await this.repo.save(updatedArchive);
    return GetArchiveDto.fromArchive(savedArchive);
  }

  async remove(id: number): Promise<void> {
    const archive = await this.findOneById(id);
    if (!archive) throw new NotFoundException();
    await this.repo.delete(id);
    return;
  }
}
