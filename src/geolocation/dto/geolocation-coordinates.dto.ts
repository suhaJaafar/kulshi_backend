import { ApiProperty } from "@nestjs/swagger";
import { IsLatitude, IsLongitude } from "class-validator";
import { Transform } from "class-transformer";
import { parseStringInt } from "@app/utils";

export class GeolocationCoordinatesDto {
  @Transform(parseStringInt)
  @ApiProperty({ format: "double", example: 12.37287323 })
  @IsLatitude()
  lat: number;

  @Transform(parseStringInt)
  @ApiProperty({ format: "double", example: 0.237848734 })
  @IsLongitude()
  lng: number;
}
