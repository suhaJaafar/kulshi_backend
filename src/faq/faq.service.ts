import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateFaqDto } from './dto/create-faq.dto';
import { UpdateFaqDto } from './dto/update-faq.dto';
import { conflictBoundary } from 'src/common/utils/error-boundaries.util';
import { Faq } from './entities/faq.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { getPaginationOptions } from 'src/common/utils/pagination.util';
import { FindFaqsQueryDto } from './dto/find-faqs-query.dto';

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
    const options = getPaginationOptions<Faq>(params);
    const [data, total] = await this.faqRepository.findAndCount(options);

    options.skip = offset;
    options.take = limit;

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
