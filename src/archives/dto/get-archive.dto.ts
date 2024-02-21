import { PickType } from "@nestjs/swagger";
import { Archive } from "@app/entities/archive.entity";

export class GetArchiveDto extends PickType(Archive, [
  "id",
  "name",
  "lang",
  "slug",
  "content",
  "updatedAt",
]) {}
