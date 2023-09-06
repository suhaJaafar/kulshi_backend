import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateUnitDto } from './dto/create-unit.dto';
import { UpdateUnitDto } from './dto/update-unit.dto';
import { KulUnit } from './entities/unit.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { getPaginationOptions } from '../common/utils/pagination.util';
import { FindUnitsQueryDto } from './dto/find-units-query.dto';
import { conflictBoundary } from '../common/utils/error-boundaries.util';

@Injectable()
export class UnitsService {
  constructor(
    @InjectRepository(KulUnit)
    private readonly unitRepository: Repository<KulUnit>,
  ) {}

  async create({ name }: CreateUnitDto): Promise<KulUnit> {
    const unit = KulUnit.create({ name: name });

    try {
      return await this.unitRepository.save(unit);
    } catch (err) {
      conflictBoundary(err);
      throw new InternalServerErrorException(err);
    }
  }

  async findAll(
    params: FindUnitsQueryDto = {},
  ): Promise<FindManyResponse<KulUnit>> {
    const { offset = 0, limit = 10 } = params;
    const options = getPaginationOptions<KulUnit>(params);
    const [data, total] = await this.unitRepository.findAndCount(options);

    options.skip = offset;
    options.take = limit;

    return { data, total, offset, limit };
  }

  findOneById(id: number): Promise<KulUnit | null> {
    return this.unitRepository.findOneBy({ id });
  }

  async updateById(id: number, updateUnitDto: UpdateUnitDto): Promise<KulUnit> {
    const unit = await this.findOneById(id);
    if (!unit) throw new NotFoundException();

    const updatedUnit = this.unitRepository.merge(unit, updateUnitDto);
    try {
      return await this.unitRepository.save(updatedUnit);
    } catch (err) {
      conflictBoundary(err);
      throw new InternalServerErrorException(err);
    }
  }

  async deleteUnit(id: number): Promise<void> {
    const unit = await this.findOneById(id);
    if (!unit) throw new NotFoundException();

    await this.unitRepository.remove(unit);
    return;
  }
}
