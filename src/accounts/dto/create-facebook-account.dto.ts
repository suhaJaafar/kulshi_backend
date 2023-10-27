import { PickType } from "@nestjs/swagger";
import { FacebookAccount } from "@app/entities/facebook-account.entity";

export class CreateFacebookAccountDto extends PickType(FacebookAccount, [
  "facebookId",
  "email",
  "emailVerified",
  "picture",
]) {}
