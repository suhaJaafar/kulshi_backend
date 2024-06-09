import { OmitType, PartialType } from "@nestjs/swagger";
import { CreateAppleAccountDto } from "@app/dto/create-apple-account.dto";

export class UpdateAppleAccountDto extends OmitType(
  PartialType(CreateAppleAccountDto),
  ["appleId"],
) {}
