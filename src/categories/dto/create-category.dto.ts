import { ApiProperty, PickType } from "@nestjs/swagger";
import { IsInt, IsNumber } from "class-validator";
import { Category } from "@app/entities/category.entity";

export class CreateCategoryDto extends PickType(Category, [
  "name",
  "description",
  "keywords",
  "usedFor",
]) {
  @IsNumber()
  @IsInt()
  @ApiProperty({ type: "integer" })
  imageId: number;
}
