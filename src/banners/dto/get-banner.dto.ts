import { ApiProperty, PickType } from "@nestjs/swagger";
import { Banner } from "@app/entities/banner.entity";
import { KulImageDto } from "@app/dto/kul-image.dto";

export class GetBannerDto extends PickType(Banner, [
  "id",
  "title",
  "summary",
  "content",
  "active",
  "startAt",
  "expireAt",
  "updatedAt",
]) {
  @ApiProperty({ type: KulImageDto })
  cover: KulImageDto;

  static get Select(): Partial<
    Record<keyof Omit<GetBannerDto, "cover">, true> & {
      cover: Partial<Record<keyof KulImageDto, true>>;
    }
  > {
    return {
      id: true,
      title: true,
      summary: true,
      content: true,
      active: true,
      startAt: true,
      expireAt: true,
      updatedAt: true,
      cover: KulImageDto.Select,
    };
  }

  static fromBanner(banner: Banner): GetBannerDto {
    return {
      id: banner.id,
      title: banner.title,
      summary: banner.summary,
      content: banner.content,
      active: banner.active,
      startAt: banner.startAt,
      expireAt: banner.expireAt,
      updatedAt: banner.updatedAt,
      cover: KulImageDto.fromKulImage(banner.cover),
    };
  }
}
