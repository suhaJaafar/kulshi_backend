import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";
import { CreateFaqDto } from "@app/dto/create-faq.dto";
import { UpdateFaqDto } from "@app/dto/update-faq.dto";
import { conflictBoundary, getPaginationResult } from "@app/utils";
import { Faq } from "@app/entities/faq.entity";
import { FindFaqsQueryDto } from "@app/dto/find-faqs-query.dto";

@Injectable()
export class FaqService {
  constructor(
    @InjectRepository(Faq)
    private readonly faqRepository: Repository<Faq>,
  ) {}

  async create({ question, answer, category }: CreateFaqDto): Promise<Faq> {
    const faq = Faq.create({
      question: question,
      answer: answer,
      category: category,
    });

    try {
      return await this.faqRepository.save(faq);
    } catch (err) {
      conflictBoundary(err);
      throw new InternalServerErrorException(err);
    }
  }

  async findAll(params: FindFaqsQueryDto = {}): Promise<FindManyResponse<Faq>> {
    const { offset = 0, limit = 10 } = params;

    const [data, total] = await getPaginationResult<Faq>({
      repo: this.faqRepository,
      params,
      queryFields: ["question", "answer"],
    });

    return { data, total, offset, limit };
  }

  findOneById(id: number): Promise<Faq | null> {
    return this.faqRepository.findOneBy({ id });
  }

  async updateById(id: number, updateFaqDto: UpdateFaqDto): Promise<Faq> {
    const faq = await this.findOneById(id);
    if (!faq) throw new NotFoundException();

    const updatedFaq = this.faqRepository.merge(faq, updateFaqDto);
    try {
      return await this.faqRepository.save(updatedFaq);
    } catch (err) {
      conflictBoundary(err);
      throw new InternalServerErrorException(err);
    }
  }

  async deleteFaq(id: number): Promise<void> {
    const faq = await this.findOneById(id);
    if (!faq) throw new NotFoundException();

    await this.faqRepository.remove(faq);
    return;
  }
}
