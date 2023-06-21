import { PartialType } from '@nestjs/swagger';
import {
  CreateServiceDto,
  CreateServiceFormDataDto,
} from './create-service.dto';

export class UpdateServiceDto extends PartialType(CreateServiceDto) {}
export class UpdateServiceFormDataDto extends PartialType(
  CreateServiceFormDataDto,
) {}
