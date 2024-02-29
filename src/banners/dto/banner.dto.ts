import { ApiProperty, PickType } from "@nestjs/swagger";
import { Banner } from "@app/entities/banner.entity";
import { ImageDto } from "@app/dto/image.dto";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";
import { GetBannersDto } from "@app/dto/get-banners.dto";

export class BannerDto extends PickType(Banner, [
  "id",
  "title",
  "summary",
  "content",
  "active",
  "startAt",
  "expireAt",
  "updatedAt",
]) {
  @ApiProperty({ type: ImageDto, nullable: true })
  cover?: ImageDto;

  static get Select(): FindOptionsSelect<BannerDto> {
    return {
      id: true,
      title: true,
      summary: true,
      content: true,
      active: true,
      startAt: true,
      expireAt: true,
      updatedAt: true,
      cover: ImageDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<GetBannersDto> {
    return {
      cover: true,
    };
  }

  static fromEntity(entity: Banner): BannerDto {
    return {
      id: entity.id,
      title: entity.title,
      summary: entity.summary,
      content: entity.content,
      active: entity.active,
      startAt: entity.startAt,
      expireAt: entity.expireAt,
      updatedAt: entity.updatedAt,
      cover: entity.cover ? ImageDto.fromEntity(entity.cover) : undefined,
    };
  }
}
