import { PartialType } from "@nestjs/swagger";
import { CreateArchiveDto } from "@app/dto/create-archive.dto";

export class UpdateArchiveDto extends PartialType(CreateArchiveDto) {}
