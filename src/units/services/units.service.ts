import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { CreateUnitDto } from "@app/dto/create-unit.dto";
import { UpdateUnitDto } from "@app/dto/update-unit.dto";
import { KulUnit } from "@app/entities/unit.entity";
import { conflictBoundary, getPaginationResult } from "@app/utils";
import { FindUnitsQueryDto } from "@app/dto/find-units-query.dto";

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
    const { offset = 0, limit } = params;

    const [data, total] = await getPaginationResult<KulUnit>({
      repo: this.unitRepository,
      params,
      queryFields: ["name"],
    });

    const response: FindManyResponse<KulUnit> = { data, total, offset };
    if (typeof limit === "number") response.limit = limit;
    console.log("Limit", limit);
    return response;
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
