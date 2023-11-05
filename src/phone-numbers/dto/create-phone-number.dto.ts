import { PickType } from "@nestjs/swagger";
import { PhoneNumber } from "@app/entities/phone-number.entity";

export class CreatePhoneNumberDto extends PickType(PhoneNumber, [
  "countryCode",
  "phoneNumber",
]) {}
