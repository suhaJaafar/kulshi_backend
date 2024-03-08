import { ApiProperty } from "@nestjs/swagger";

export class GeolocationCoordinatesDto {
  @ApiProperty()
  lat: number;

  @ApiProperty()
  lng: number;
}
