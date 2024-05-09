import { ApiProperty, PickType } from "@nestjs/swagger";
import { User } from "@app/entities/user.entity";
import { ImageDto } from "@app/dto/image.dto";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";

export class UserInfoDto extends PickType(User, [
  "givenName",
  "familyName",
  "displayName",
]) {
  @ApiProperty({ type: ImageDto, nullable: true })
  image?: ImageDto;

  static get Select(): FindOptionsSelect<User> {
    return {
      givenName: true,
      familyName: true,
      displayName: true,
      image: ImageDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<User> {
    return {
      image: true,
    };
  }

  static fromEntity(entity: User): UserInfoDto {
    return {
      givenName: entity.givenName,
      familyName: entity.familyName,
      displayName: entity.displayName,
      image: entity.image && ImageDto.fromEntity(entity.image),
    };
  }
}
