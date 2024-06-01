import { ImageDto } from "@app/dto/image.dto";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { Shop } from "@app/entities/shop.entity";
import { parseStringIntArray } from "@app/utils";
import { ApiProperty, PickType } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
  IsIn,
  IsLatLong,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";
import { FindOptionsSelect, SelectQueryBuilder } from "typeorm";

export class GetShopsDto extends PickType(Shop, [
  "id",
  "name",
  "bio",
  "active",
]) {
  @ApiProperty({ type: ImageDto, nullable: true })
  cover?: ImageDto;

  static get Select(): FindOptionsSelect<Shop> {
    return {
      id: true,
      name: true,
      bio: true,
      active: true,
      // Selected to be used in the queryCover method
      coverId: true,
    };
  }

  /**
   * Add 'cover' which is an image from 'images' relation where its id matches 'coverId'
   * @param query The query builder query
   */
  static queryCover(query: SelectQueryBuilder<any>, alias = "query"): void {
    query
      .leftJoin(`${alias}.images`, "cover", `cover.id = ${alias}.coverId`)
      .addSelect(["cover.id", "cover.url", "cover.alt"]);
  }

  static fromEntity(entity: Shop): GetShopsDto {
    const coverImage = entity.images?.find((i) => i.id === entity.coverId);
    return {
      id: entity.id,
      name: entity.name,
      bio: entity.bio,
      active: entity.active,
      cover: coverImage && ImageDto.fromEntity(coverImage),
    };
  }
}

const OrderProps: Array<keyof GetShopsDto | "popularity"> = [
  "id",
  "name",
  "bio",
  "popularity",
];

export class GetShopsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof Shop | "popularity";

  @Transform(parseStringIntArray)
  @IsOptional()
  @IsNumber({}, { each: true })
  @ApiProperty({ required: false, isArray: true, type: "integer" })
  categoriesIds?: number[];

  @IsOptional()
  @IsLatLong()
  @ApiProperty({ required: false })
  nearLatLong?: string;
}
