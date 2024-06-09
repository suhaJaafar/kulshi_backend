import { PickType } from "@nestjs/swagger";
import { AppleAccount } from "@app/entities/apple-account.entity";

export class CreateAppleAccountDto extends PickType(AppleAccount, [
  "appleId",
  "email",
  "emailVerified",
]) {}
