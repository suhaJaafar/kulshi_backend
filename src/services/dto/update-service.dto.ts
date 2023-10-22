import { PartialType } from "@nestjs/swagger";
import { CreateServiceDto } from "@app/dto/create-service.dto";

export class UpdateServiceDto extends PartialType(CreateServiceDto) {}
