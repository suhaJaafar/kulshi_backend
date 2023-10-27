import { PartialType } from "@nestjs/swagger";
import { CreateFaqDto } from "@app/dto/create-faq.dto";

export class UpdateFaqDto extends PartialType(CreateFaqDto) {}
