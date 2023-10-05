import { GoogleAccount } from '../google-accounts/entities/google-account.entity';
import { ApiProperty } from '@nestjs/swagger';
import { FacebookAccount } from '../facebook-accounts/entities/facebook-account.entity';

export class AccountsDto {
  @ApiProperty({ type: () => GoogleAccount, nullable: true })
  googleAccount?: GoogleAccount;

  @ApiProperty({ type: () => FacebookAccount, nullable: true })
  facebookAccount?: FacebookAccount;
}
