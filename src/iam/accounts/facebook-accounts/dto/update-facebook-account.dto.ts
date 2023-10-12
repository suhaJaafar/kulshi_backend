import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateFacebookAccountDto } from './create-facebook-account.dto';

export class UpdateFacebookAccountDto extends OmitType(
  PartialType(CreateFacebookAccountDto),
  ['facebookId'],
) {}
