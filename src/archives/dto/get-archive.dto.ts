import { PickType } from "@nestjs/swagger";
import { Archive } from "@app/entities/archive.entity";

export class GetArchiveDto extends PickType(Archive, [
  "id",
  "name",
  "lang",
  "slug",
  "content",
  "updatedAt",
]) {
  static get Select(): Partial<Record<keyof GetArchiveDto, true>> {
    return {
      id: true,
      name: true,
      lang: true,
      slug: true,
      content: true,
      updatedAt: true,
    };
  }

  static fromArchive(archive: Archive): GetArchiveDto {
    return {
      id: archive.id,
      name: archive.name,
      lang: archive.lang,
      slug: archive.slug,
      content: archive.content,
      updatedAt: archive.updatedAt,
    };
  }
}
