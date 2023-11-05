import { OmitType, PartialType } from "@nestjs/swagger";
import { CreateGoogleAccountDto } from "@app/dto/create-google-account.dto";

export class UpdateGoogleAccountDto extends OmitType(
  PartialType(CreateGoogleAccountDto),
  ["googleId"],
) {}
