import { ApiProperty, PickType } from "@nestjs/swagger";
import { User } from "@app/entities/user.entity";
import { GeolocationDto } from "@app/dto/geolocation.dto";
import { PhoneNumberDto } from "@app/dto/phone-number.dto";
import { ImageDto } from "@app/dto/image.dto";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";

export class UserProfileDto extends PickType(User, [
  "id",
  "givenName",
  "familyName",
  "displayName",
  "gender",
  "email",
]) {
  @ApiProperty({ nullable: true })
  shopId?: string;

  @ApiProperty({ type: GeolocationDto, nullable: true })
  location?: GeolocationDto;

  @ApiProperty({ type: PhoneNumberDto, nullable: true })
  phoneNumber?: PhoneNumberDto;

  @ApiProperty({ type: ImageDto, nullable: true })
  image?: ImageDto;

  static get Select(): FindOptionsSelect<User> {
    return {
      id: true,
      givenName: true,
      familyName: true,
      gender: true,
      email: true,
      roles: true,
      location: GeolocationDto.Select,
      phoneNumber: PhoneNumberDto.Select,
      image: ImageDto.Select,
      shop: { id: true },
    };
  }

  static get Relations(): FindOptionsRelations<User> {
    return {
      location: true,
      phoneNumber: true,
      image: true,
      shop: true,
    };
  }

  static fromEntity(entity: User): UserProfileDto {
    return {
      id: entity.id,
      givenName: entity.givenName,
      familyName: entity.familyName,
      displayName: entity.displayName,
      gender: entity.gender,
      email: entity.email,
      shopId: entity.shop?.id,
      location: entity.location && GeolocationDto.fromEntity(entity.location),
      phoneNumber:
        entity.phoneNumber && PhoneNumberDto.fromEntity(entity.phoneNumber),
      image: entity.image && ImageDto.fromEntity(entity.image),
    };
  }
}
