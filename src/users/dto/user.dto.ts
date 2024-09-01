import { ApiProperty, PickType } from "@nestjs/swagger";
import { User } from "@app/entities/user.entity";
import { ImageDto } from "@app/dto/image.dto";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";
import { FcmTokenDto } from "@app/dto/fcm-token-dto";

export class UserDto extends PickType(User, [
  "givenName",
  "familyName",
  "displayName",
]) {
  @ApiProperty({ type: ImageDto, nullable: true })
  image?: ImageDto;

  @ApiProperty({ type: FcmTokenDto, nullable: true, isArray: true })
  fcmTokens?: FcmTokenDto[];

  static get Select(): FindOptionsSelect<User> {
    return {
      givenName: true,
      familyName: true,
      image: ImageDto.Select,
      fcmTokens: FcmTokenDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<User> {
    return {
      image: true,
      fcmTokens: true,
    };
  }

  static fromEntity(entity: User): UserDto {
    return {
      givenName: entity.givenName,
      familyName: entity.familyName,
      displayName: entity.displayName,
      image: entity.image ? ImageDto.fromEntity(entity.image) : undefined,
      fcmTokens: entity.fcmTokens?.map(FcmTokenDto.fromEntity) ?? [],
    };
  }
}
