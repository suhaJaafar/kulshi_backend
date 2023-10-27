import { PartialType } from "@nestjs/swagger";
import { CreateBannerDto } from "@app/dto/create-banner.dto";

export class UpdateBannerDto extends PartialType(CreateBannerDto) {}
