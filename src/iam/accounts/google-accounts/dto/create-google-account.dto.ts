import { PickType } from '@nestjs/swagger';
import { GoogleAccount } from '../entities/google-account.entity';

export class CreateGoogleAccountDto extends PickType(GoogleAccount, [
  'googleId',
  'email',
  'emailVerified',
  'picture',
]) {}
