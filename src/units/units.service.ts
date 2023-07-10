import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUnitDto } from './dto/create-unit.dto';
import { UpdateUnitDto } from './dto/update-unit.dto';
import { Unit } from './entities/unit.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { getPaginationOptions } from '../common/utils/pagination.util';
import { FindUnitsQueryDto } from './dto/find-units-query.dto';

@Injectable()
export class UnitsService {
  constructor(
    @InjectRepository(Unit)
    private readonly unitRepository: Repository<Unit>,
  ) {}

  async create(createUnitDto: CreateUnitDto): Promise<Unit> {
    const unit = Unit.create({ name: createUnitDto.name });
    return this.unitRepository.save(unit);
  }

  async findAll(
    params: FindUnitsQueryDto = {},
  ): Promise<FindManyResponse<Unit>> {
    const options = getPaginationOptions<Unit>(params);
    const [data, total] = await this.unitRepository.findAndCount(options);
    return { data, total };
  }

  async findOneById(id: number): Promise<Unit> {
    const unit = await this.unitRepository.findOne({
      where: { id },
    });

    if (!unit) {
      throw new NotFoundException('Unit not found');
    }

    return unit;
  }

  async updateById(id: number, updateUnitDto: UpdateUnitDto): Promise<Unit> {
    const unit = await this.findOneById(id);
    if (!unit) throw new NotFoundException();
    const updatedUnit = this.unitRepository.merge(unit, updateUnitDto);
    return this.unitRepository.save(updatedUnit);
  }

  async deleteUnit(id: number): Promise<void> {
    const unit = await this.findOneById(id);
    if (!unit) throw new NotFoundException();
    await this.unitRepository.remove(unit);
    return;
  }
}
