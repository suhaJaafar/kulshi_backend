import { PartialType } from '@nestjs/swagger';
import { CreateBannerDto, CreateBannerFormDataDto } from './create-banner.dto';

export class UpdateBannerDto extends PartialType(CreateBannerDto) {}
export class UpdateBannerFormDataDto extends PartialType(
  CreateBannerFormDataDto,
) {}
