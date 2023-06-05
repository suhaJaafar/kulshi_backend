import {
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from '@nestjs/swagger';
import { CreateImageDto } from './create-image.dto';

const WithoutOwnerType = PartialType(
  OmitType(CreateImageDto, ['ownerType', 'file']),
);
const OnlyFile = PickType(CreateImageDto, ['file']);

export class CreateCategoryImageDto extends IntersectionType(
  OnlyFile,
  WithoutOwnerType,
) {}
