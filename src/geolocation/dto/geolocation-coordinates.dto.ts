import { ApiProperty } from "@nestjs/swagger";
import { IsNumber } from "class-validator";

export class GeolocationCoordinatesDto {
  @ApiProperty({ format: "double", example: 12.37287323 })
  @IsNumber()
  lat: number;

  @ApiProperty({ format: "double", example: 0.237848734 })
  @IsNumber()
  lng: number;
}
