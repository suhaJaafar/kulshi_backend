import { IntersectionType, PartialType, PickType } from "@nestjs/swagger";
import { CreateShopDto } from "@app/dto/create-shop.dto";
import { Shop } from "@app/entities/shop.entity";

export class UpdateShopDto extends PartialType(
  IntersectionType(
    PickType(CreateShopDto, ["name", "bio", "description", "categoriesIds"]),
    PickType(Shop, ["active", "coverId"]),
  ),
) {}
