import { ApiProperty, PickType } from "@nestjs/swagger";
import { Banner } from "@app/entities/banner.entity";
import { ImageDto } from "@app/dto/image.dto";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";

export class GetBannersDto extends PickType(Banner, [
  "id",
  "title",
  "summary",
  "active",
  "expireAt",
]) {
  @ApiProperty({ type: ImageDto, nullable: true })
  cover?: ImageDto;

  static get Select(): FindOptionsSelect<GetBannersDto> {
    return {
      id: true,
      title: true,
      summary: true,
      active: true,
      expireAt: true,
      cover: ImageDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<GetBannersDto> {
    return {
      cover: true,
    };
  }

  static fromEntity(entity: Banner): GetBannersDto {
    return {
      id: entity.id,
      title: entity.title,
      summary: entity.summary,
      active: entity.active,
      expireAt: entity.expireAt,
      cover: entity.cover ? ImageDto.fromEntity(entity.cover) : undefined,
    };
  }
}
