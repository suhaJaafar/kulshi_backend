import { ApiProperty, OmitType, PartialType } from "@nestjs/swagger";
import { CreateServiceDto } from "@app/dto/create-service.dto";
import { Column } from "typeorm";
import { IsNumber, IsOptional, Min } from "class-validator";
import { IsGreaterThan } from "@app/decorators";

export class UpdateServiceDto extends PartialType(
  OmitType(CreateServiceDto, ["priceTo"]),
) {
  @Column({ nullable: true })
  @IsNumber()
  @Min(-1)
  @IsGreaterThan("price", { skipIfValueIs: -1 })
  @IsOptional()
  @ApiProperty({ nullable: true, required: false, format: "double" })
  priceTo?: number;
}
