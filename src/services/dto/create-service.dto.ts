import { ApiProperty, PickType } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber } from "class-validator";
import { Transform } from "class-transformer";
import { parseStringInt } from "@app/utils";
import { Service } from "@app/entities/service.entity";

export class CreateServiceDto extends PickType(Service, [
  "name",
  "description",
  "summary",
  "active",
  "price",
  "priceTo",
]) {
  @Transform(parseStringInt)
  @IsNumber()
  @ApiProperty({ example: 1 })
  unitId: number;

  @Transform(parseStringInt)
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ example: 1 })
  categoryId: number;

  @ApiProperty({
    type: "string",
    format: "binary",
    nullable: true,
    required: false,
  })
  file?: Express.Multer.File;
}
