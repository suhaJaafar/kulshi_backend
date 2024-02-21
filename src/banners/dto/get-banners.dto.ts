import { ApiProperty, PickType } from "@nestjs/swagger";
import { Banner } from "@app/entities/banner.entity";
import { KulImageDto } from "@app/dto/kul-image.dto";

export class GetBannersDto extends PickType(Banner, [
  "id",
  "title",
  "summary",
  "active",
  "expireAt",
]) {
  @ApiProperty({ type: KulImageDto })
  cover: KulImageDto;

  static get Select(): Partial<
    Record<keyof Omit<GetBannersDto, "cover">, true> & {
      cover: Partial<Record<keyof KulImageDto, true>>;
    }
  > {
    return {
      id: true,
      title: true,
      summary: true,
      active: true,
      expireAt: true,
      cover: KulImageDto.Select,
    };
  }
}
