import { ApiProperty, PickType } from "@nestjs/swagger";
import { KulGeolocation } from "@app/entities/kul-geolocation.entity";
import { FindOptionsSelect } from "typeorm";
import { GeolocationCoordinatesDto } from "@app/dto/geolocation-coordinates.dto";

export class GeolocationDto extends PickType(KulGeolocation, [
  "id",
  "houseNumber",
  "street",
  "postCode",
  "state",
  "country",
  "extraInfo",
]) {
  @ApiProperty({ type: GeolocationCoordinatesDto })
  coordinates: GeolocationCoordinatesDto;

  static get Select(): FindOptionsSelect<KulGeolocation> {
    return {
      id: true,
      houseNumber: true,
      street: true,
      postCode: true,
      state: true,
      country: true,
      point: true as any,
      extraInfo: true,
    };
  }

  static fromEntity(entity: KulGeolocation): GeolocationDto {
    console.debug(entity.point?.coordinates);
    return {
      id: entity.id,
      houseNumber: entity.houseNumber,
      street: entity.street,
      postCode: entity.postCode,
      state: entity.state,
      country: entity.country,
      extraInfo: entity.extraInfo,
      coordinates: {
        lng: entity.point?.coordinates[0] ?? 0,
        lat: entity.point?.coordinates[1] ?? 0,
      },
    };
  }
}
