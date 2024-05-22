import { IntersectionType, OmitType } from "@nestjs/swagger";
import { ShopRequest } from "@app/entities/shop-request.entity";

export class CreateShopRequestDto extends IntersectionType(
  OmitType(ShopRequest, [
    "id",
    "country",
    "user",
    "deletedAt",
    "createdAt",
    "updatedAt",
    "point",
    "status",
  ]),
) {}
