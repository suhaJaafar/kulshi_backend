import { PartialType } from "@nestjs/swagger";
import { CreateGeolocationDto } from "@app/dto/create-geolocation.dto";

export class UpdateGeolocationDto extends PartialType(CreateGeolocationDto) {}
