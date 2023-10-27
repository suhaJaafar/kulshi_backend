import { OmitType } from "@nestjs/swagger";
import { ShopRequest } from "../entities/shop-request.entity";

export class CreateShopRequestDto extends OmitType(ShopRequest, [
  "id",
  "country",
  "user",
  "lat",
  "lng",
  "deletedAt",
  "createdAt",
  "updatedAt",
]) {}
