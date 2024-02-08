import { OmitType } from "@nestjs/swagger";
import { PhoneDto } from "@app/dto/phone.dto";

export class AddShopPhoneNumberDto extends OmitType(PhoneDto, ["channel"]) {}
