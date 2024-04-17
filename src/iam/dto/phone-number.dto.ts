import { PickType } from "@nestjs/swagger";
import { PhoneNumber } from "@app/entities/phone-number.entity";
import { FindOptionsSelect } from "typeorm";

export class PhoneNumberDto extends PickType(PhoneNumber, [
  "id",
  "countryCode",
  "phoneNumber",
  "phoneVerified",
]) {
  static get Select(): FindOptionsSelect<PhoneNumber> {
    return {
      id: true,
      countryCode: true,
      phoneNumber: true,
      phoneVerified: true,
    };
  }

  static fromEntity(entity: PhoneNumber): PhoneNumberDto {
    return {
      id: entity.id,
      countryCode: entity.countryCode,
      phoneNumber: entity.phoneNumber,
      phoneVerified: entity.phoneVerified,
    };
  }
}
