import { IsEnum } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { ShopRequestReviewDecision } from "../../shop-request/enums";

export class ReviewShopRequestDto {
  @IsEnum(ShopRequestReviewDecision)
  @ApiProperty({ enum: ShopRequestReviewDecision })
  decision: ShopRequestReviewDecision;
}
