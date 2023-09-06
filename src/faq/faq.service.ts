import { Injectable } from '@nestjs/common';
import { CreateFaqDto } from './dto/create-faq.dto';
import { UpdateFaqDto } from './dto/update-faq.dto';

@Injectable()
export class FaqService {
  create(createFaqDto: CreateFaqDto) {
    return 'This action adds a new faq';
  }

  async create({ name }: CreateUnitDto): Promise<KulUnit> {
    const unit = KulUnit.create({ name: name });

    try {
      return await this.unitRepository.save(unit);
    } catch (err) {
      conflictBoundary(err);
      throw new InternalServerErrorException(err);
    }
  }

  findAll() {
    return `This action returns all faq`;
  }

  findOne(id: number) {
    return `This action returns a #${id} faq`;
  }

  update(id: number, updateFaqDto: UpdateFaqDto) {
    return `This action updates a #${id} faq`;
  }

  remove(id: number) {
    return `This action removes a #${id} faq`;
  }
}
