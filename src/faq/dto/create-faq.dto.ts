import { ApiProperty, PickType } from "@nestjs/swagger";
import { Faq } from "@app/entities/faq.entity";
import { IsNotEmpty, IsNumber } from "class-validator";

export class CreateFaqDto extends PickType(Faq, ["question", "answer"]) {
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ type: "integer" })
  categoryId: number;
}
