import { PartialType } from '@nestjs/swagger';
import { CreatePopularityDto } from './create-popularity.dto';

export class UpdatePopularityDto extends PartialType(CreatePopularityDto) {}
