import { ApiProperty, PickType } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber } from "class-validator";
import { Service } from "@app/entities/service.entity";

export class CreateServiceDto extends PickType(Service, [
  "name",
  "description",
  "summary",
  "active",
  "price",
  "priceTo",
]) {
  @IsNumber()
  @ApiProperty({ example: 1, type: "integer" })
  unitId: number;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ example: 1, type: "integer" })
  categoryId: number;
}
