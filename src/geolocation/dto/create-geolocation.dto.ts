import { ApiProperty, OmitType } from "@nestjs/swagger";
import { KulGeolocation } from "../entities/kul-geolocation.entity";
import { IsNumber } from "class-validator";

export class CreateGeolocationDto extends OmitType(KulGeolocation, [
  "id",
  "createdAt",
  "updatedAt",
  "user",
  "shop",
  "seed",
  "coordinates",
]) {
  @ApiProperty({ type: "decimal", example: 12.37287323 })
  @IsNumber()
  lat: number;

  @ApiProperty({ type: "decimal", example: 0.237848734 })
  @IsNumber()
  lng: number;
}
