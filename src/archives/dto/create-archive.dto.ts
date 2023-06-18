import { PickType } from '@nestjs/swagger';
import { Archive } from '../entities/archive.entity';

export class CreateArchiveDto extends PickType(Archive, [
  'name',
  'content',
  'lang',
]) {}
