import { PickType } from "@nestjs/swagger";
import { KulImage } from "@app/entities/kul-image.entity";

export class KulImageDto extends PickType(KulImage, ["id", "url", "alt"]) {
  static get Select(): Partial<Record<keyof KulImageDto, true>> {
    return {
      id: true,
      url: true,
      alt: true,
    };
  }

  static fromKulImage(kulImage: KulImage): KulImageDto {
    return {
      id: kulImage.id,
      url: kulImage.url,
      alt: kulImage.alt,
    };
  }
}
