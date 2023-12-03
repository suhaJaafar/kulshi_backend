import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { CreateFaqDto } from "@app/dto/create-faq.dto";
import { UpdateFaqDto } from "@app/dto/update-faq.dto";
import { conflictBoundary, getPaginationResult } from "@app/utils";
import { Faq } from "@app/entities/faq.entity";
import { FindFaqsQueryDto } from "@app/dto/find-faqs-query.dto";
import { CategoriesService } from "@app/services/categories.service";

@Injectable()
export class FaqService {
  private readonly logger = new Logger(FaqService.name);

  constructor(
    @InjectRepository(Faq)
    private readonly faqRepository: Repository<Faq>,
    private readonly categoriesService: CategoriesService,
  ) {}

  async create(createFaqDto: CreateFaqDto): Promise<Faq> {
    const { categoryId, ...faqData } = createFaqDto;

    const category = await this.categoriesService.findOneById(categoryId);

    if (!category) {
      throw new NotFoundException(`Category with ID ${categoryId} not found`);
    }

    const faq = this.faqRepository.create({
      ...faqData,
      category,
    });

    try {
      return await this.faqRepository.save(faq);
    } catch (err) {
      this.logger.error(err);
      throw new InternalServerErrorException("Failed to create faq");
    }
  }

  async findAll(params: FindFaqsQueryDto): Promise<FindManyResponse<Faq>> {
    const { offset = 0, limit = 10 } = params;

    const [data, total] = await getPaginationResult<Faq>({
      repo: this.faqRepository,
      params,
      queryFields: ["id", "question", "answer"],
      filters: {
        category: params.category,
      },
      customQuery: (query) => {
        if (params.category) {
          query.andWhere("query.categoryId = :categoryId", {
            categoryId: params.category,
          });
        }
      },
    });

    return { data, total, offset, limit };
  }

  findOneById(id: number): Promise<Faq | null> {
    return this.faqRepository.findOneBy({ id });
  }

  async updateById(id: number, updateFaqDto: UpdateFaqDto): Promise<Faq> {
    const faq = await this.findOneById(id);
    if (!faq) throw new NotFoundException();

    const { categoryId, ...restUpdateData } = updateFaqDto;

    if (categoryId !== undefined) {
      const category = await this.categoriesService.findOneById(categoryId);

      if (!category) {
        throw new NotFoundException(`Category with ID ${categoryId} not found`);
      }
      faq.category = category;
    }

    const updatedFaq = this.faqRepository.merge(faq, restUpdateData);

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
