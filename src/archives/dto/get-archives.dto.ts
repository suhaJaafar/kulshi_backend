import { PickType } from "@nestjs/swagger";
import { Archive } from "@app/entities/archive.entity";

export class GetArchivesDto extends PickType(Archive, [
  "id",
  "name",
  "lang",
  "slug",
  "updatedAt",
]) {}
