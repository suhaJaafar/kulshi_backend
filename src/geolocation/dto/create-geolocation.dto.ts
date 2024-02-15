import { ApiProperty, PickType } from "@nestjs/swagger";
import { KulGeolocation } from "../entities/kul-geolocation.entity";
import { IsNumber } from "class-validator";

export class CreateGeolocationDto extends PickType(KulGeolocation, [
  "country",
  "postCode",
  "state",
  "street",
  "houseNumber",
  "extraInfo",
]) {
  @ApiProperty({ example: 12.37287323 })
  @IsNumber()
  lat: number;

  @ApiProperty({ example: 0.237848734 })
  @IsNumber()
  lng: number;
}
