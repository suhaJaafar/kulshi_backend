import { IsInt } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class RemoveShopPhoneNumberDto {
  @IsInt()
  @ApiProperty({ description: "ID of the phone number entity" })
  id: number;
}
