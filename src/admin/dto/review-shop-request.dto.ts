import { IsEnum } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { ShopRequestStatus } from "@app/enums";

export class ReviewShopRequestDto {
  @IsEnum(ShopRequestStatus)
  @ApiProperty({ enum: ShopRequestStatus })
  decision: ShopRequestStatus;
}
