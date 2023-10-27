import { ApiProperty } from "@nestjs/swagger";
import { GoogleAccount } from "@app/entities/google-account.entity";
import { FacebookAccount } from "@app/entities/facebook-account.entity";

export class AccountsDto {
  @ApiProperty({ type: () => GoogleAccount, nullable: true })
  googleAccount?: GoogleAccount;

  @ApiProperty({ type: () => FacebookAccount, nullable: true })
  facebookAccount?: FacebookAccount;
}
