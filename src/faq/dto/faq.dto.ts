import { ApiProperty, PickType } from "@nestjs/swagger";
import { Faq } from "@app/entities/faq.entity";
import { CategoryDto } from "@app/dto/category.dto";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";

export class FaqDto extends PickType(Faq, ["id", "question", "answer"]) {
  @ApiProperty({ type: CategoryDto, nullable: true })
  category?: CategoryDto;

  static get Select(): FindOptionsSelect<Faq> {
    return {
      id: true,
      question: true,
      answer: true,
      category: CategoryDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<Faq> {
    return {
      category: CategoryDto.Relations,
    };
  }

  static fromEntity(entity: Faq): FaqDto {
    return {
      id: entity.id,
      question: entity.question,
      answer: entity.answer,
      category: entity.category
        ? CategoryDto.fromEntity(entity.category)
        : undefined,
    };
  }
}
