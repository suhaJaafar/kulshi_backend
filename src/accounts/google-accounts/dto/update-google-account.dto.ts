import { PartialType } from '@nestjs/swagger';
import { CreateGoogleAccountDto } from './create-google-account.dto';

export class UpdateGoogleAccountDto extends PartialType(
  CreateGoogleAccountDto,
) {}
