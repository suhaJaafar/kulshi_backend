import { ShopRequest } from "@app/entities/shop-request.entity";
import { IntersectionType, OmitType } from "@nestjs/swagger";
import { GeolocationCoordinatesDto } from "@app/dto/geolocation-coordinates.dto";

export class CreateShopRequestDto extends IntersectionType(
  OmitType(ShopRequest, [
    "id",
    "country",
    "user",
    "deletedAt",
    "createdAt",
    "updatedAt",
    "point",
  ]),
  GeolocationCoordinatesDto,
) {}
