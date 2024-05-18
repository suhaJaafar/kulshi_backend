import { IsInt } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class RemoveShopPhoneNumberDto {
  @IsInt()
  @ApiProperty({ type: "integer" })
  id: number;
}
