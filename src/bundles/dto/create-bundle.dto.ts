import { ApiProperty, PickType } from "@nestjs/swagger";
import { IsArray, IsInt, IsNotEmpty, IsUUID } from "class-validator";
import { Bundle } from "@app/entities/bundle.entity";

export class CreateBundleDto extends PickType(Bundle, [
  "name",
  "description",
  "price",
  "active",
]) {
  @IsArray()
  @IsInt({ each: true })
  @IsNotEmpty()
  @ApiProperty({ type: "integer", isArray: true })
  servicesIds: number[];
}

export class CreateBundleAsAdminDto extends CreateBundleDto {
  @IsNotEmpty()
  @IsUUID()
  @ApiProperty({ type: String, format: "uuid" })
  shopId: string;
}
