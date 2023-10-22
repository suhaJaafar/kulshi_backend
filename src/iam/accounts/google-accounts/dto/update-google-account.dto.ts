import { OmitType, PartialType } from "@nestjs/swagger";
import { CreateGoogleAccountDto } from "./create-google-account.dto";

export class UpdateGoogleAccountDto extends OmitType(
  PartialType(CreateGoogleAccountDto),
  ["googleId"],
) {}
