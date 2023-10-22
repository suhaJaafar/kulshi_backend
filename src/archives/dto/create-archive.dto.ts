import { PickType } from "@nestjs/swagger";
import { Archive, ArchiveRequiredFields } from "../entities/archive.entity";

const requiredFields: ArchiveRequiredFields[] = ["name", "content", "lang"];
export class CreateArchiveDto extends PickType(Archive, requiredFields) {}
