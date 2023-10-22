import { PickType } from "@nestjs/swagger";
import { Faq } from "../entities/faq.entity";

export class CreateFaqDto extends PickType(Faq, [
  "question",
  "answer",
  "category",
]) {}
