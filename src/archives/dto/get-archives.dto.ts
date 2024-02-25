import { PickType } from "@nestjs/swagger";
import { Archive } from "@app/entities/archive.entity";
import { FindOptionsSelect } from "typeorm";

export class GetArchivesDto extends PickType(Archive, [
  "id",
  "name",
  "lang",
  "slug",
  "updatedAt",
]) {
  static get Select(): FindOptionsSelect<GetArchivesDto> {
    return {
      id: true,
      name: true,
      lang: true,
      slug: true,
      updatedAt: true,
    };
  }

  static fromEntity(entity: Archive): GetArchivesDto {
    return {
      id: entity.id,
      name: entity.name,
      lang: entity.lang,
      slug: entity.slug,
      updatedAt: entity.updatedAt,
    };
  }
}
