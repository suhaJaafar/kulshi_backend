import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateBundleDto } from './create-bundle.dto';

export class UpdateBundleDto extends PartialType(
  OmitType(CreateBundleDto, ['shopId']),
) {}
