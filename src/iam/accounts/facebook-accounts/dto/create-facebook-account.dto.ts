import { PickType } from "@nestjs/swagger";
import { FacebookAccount } from "../entities/facebook-account.entity";

export class CreateFacebookAccountDto extends PickType(FacebookAccount, [
  "facebookId",
  "email",
  "emailVerified",
  "picture",
]) {}
