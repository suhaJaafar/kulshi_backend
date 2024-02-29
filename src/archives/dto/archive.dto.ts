import { PickType } from "@nestjs/swagger";
import { Archive } from "@app/entities/archive.entity";
import { FindOptionsSelect } from "typeorm";

export class ArchiveDto extends PickType(Archive, [
  "id",
  "name",
  "lang",
  "slug",
  "content",
  "updatedAt",
]) {
  static get Select(): FindOptionsSelect<ArchiveDto> {
    return {
      id: true,
      name: true,
      lang: true,
      slug: true,
      content: true,
      updatedAt: true,
    };
  }

  static fromEntity(entity: Archive): ArchiveDto {
    return {
      id: entity.id,
      name: entity.name,
      lang: entity.lang,
      slug: entity.slug,
      content: entity.content,
      updatedAt: entity.updatedAt,
    };
  }
}
