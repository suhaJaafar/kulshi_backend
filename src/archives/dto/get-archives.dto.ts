import { PickType } from "@nestjs/swagger";
import { Archive } from "@app/entities/archive.entity";

export class GetArchivesDto extends PickType(Archive, [
  "id",
  "name",
  "lang",
  "slug",
  "updatedAt",
]) {
  static get Select(): Partial<Record<keyof GetArchivesDto, true>> {
    return {
      id: true,
      name: true,
      lang: true,
      slug: true,
      updatedAt: true,
    };
  }

  static fromArchive(archive: Archive): GetArchivesDto {
    return {
      id: archive.id,
      name: archive.name,
      lang: archive.lang,
      slug: archive.slug,
      updatedAt: archive.updatedAt,
    };
  }
}
