import { IntersectionType, PickType } from "@nestjs/swagger";
import { KulGeolocation } from "../entities/kul-geolocation.entity";
import { GeolocationCoordinatesDto } from "@app/dto/geolocation-coordinates.dto";

export class UpdateGeolocationDto extends IntersectionType(
  PickType(KulGeolocation, [
    "country",
    "postCode",
    "state",
    "street",
    "houseNumber",
    "extraInfo",
  ]),
  GeolocationCoordinatesDto,
) {}
