import { OmitType } from "@nestjs/swagger";
import { ShopRequest } from "@app/entities/shop-request.entity";

export class CreateShopRequestDto extends OmitType(ShopRequest, [
  "id",
  "country",
  "user",
  "lat",
  "lng",
  "status",
  "deletedAt",
  "createdAt",
  "updatedAt",
]) {}
