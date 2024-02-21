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
    return {
      id: savedArchive.id,
      name: savedArchive.name,
      lang: savedArchive.lang,
      slug: savedArchive.slug,
      content: savedArchive.content,
      updatedAt: savedArchive.updatedAt,
    };
  }

  async findAll(
    params: FindArchivesQueryDto = {},
  ): Promise<FindManyResponse<GetArchivesDto>> {
    const { offset = 0, limit = 10 } = params;

    const [data, total] = await getPaginationResult<GetArchivesDto>({
      repo: this.repo,
      params,
      queryFields: ["name", "slug"],
      select: {
        id: true,
        name: true,
        slug: true,
        lang: true,
        updatedAt: true,
      },
    });

    return { data, total, offset, limit };
  }

  findOneById(id: number): Promise<GetArchiveDto | null> {
    return this.repo.findOne({
      where: { id },
      select: ["id", "name", "lang", "slug", "content", "updatedAt"],
    });
  }

  findOneBySlug(
    slug: string,
    lang: SupportedLanguages,
  ): Promise<GetArchiveDto | null> {
    return this.repo.findOne({
      where: { slug, lang },
      select: ["id", "name", "lang", "slug", "content", "updatedAt"],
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
    return {
      id: savedArchive.id,
      name: savedArchive.name,
      lang: savedArchive.lang,
      slug: savedArchive.slug,
      content: savedArchive.content,
      updatedAt: savedArchive.updatedAt,
    };
  }

  async remove(id: number): Promise<void> {
    const archive = await this.findOneById(id);
    if (!archive) throw new NotFoundException();
    await this.repo.delete(id);
    return;
  }
}
