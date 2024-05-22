import { IntersectionType, OmitType } from "@nestjs/swagger";
import { ShopRequest } from "@app/entities/shop-request.entity";
import { FindOptionsSelect } from "typeorm";
import { GeolocationCoordinatesDto } from "@app/dto/geolocation-coordinates.dto";

export class ShopRequestDto extends IntersectionType(
  OmitType(ShopRequest, ["point", "user", "deletedAt"]),
  GeolocationCoordinatesDto,
) {
  static get Select(): FindOptionsSelect<ShopRequest> {
    return {
      id: true,
      name: true,
      bio: true,
      description: true,
      countryCode: true,
      phoneNumber: true,
      email: true,
      message: true,
      country: true,
      state: true,
      language: true,
      status: true,
      point: true as any,
      createdAt: true,
      updatedAt: true,
    };
  }

  static fromEntity(entity: ShopRequest): ShopRequestDto {
    return {
      id: entity.id,
      name: entity.name,
      bio: entity.bio,
      description: entity.description,
      countryCode: entity.countryCode,
      phoneNumber: entity.phoneNumber,
      email: entity.email,
      message: entity.message,
      country: entity.country,
      state: entity.state,
      language: entity.language,
      status: entity.status,
      lng: entity.point?.coordinates[0] ?? 0,
      lat: entity.point?.coordinates[1] ?? 0,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}
