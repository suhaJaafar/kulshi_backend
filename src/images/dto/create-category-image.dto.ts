import { OmitType } from '@nestjs/swagger';
import { CreateImageDto } from './create-image.dto';

export class CreateCategoryImageDto extends OmitType(CreateImageDto, [
  'ownerType',
]) {}
