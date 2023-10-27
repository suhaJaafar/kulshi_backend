import { OmitType } from "@nestjs/swagger";
import { KulGeolocation } from "@app/entities/kul-geolocation.entity";

export class CreateGeolocationDto extends OmitType(KulGeolocation, [
  "id",
  "createdAt",
  "updatedAt",
  "user",
  "shop",
  "seed",
]) {}
