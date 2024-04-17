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
import { UnitDto } from "@app/dto/Unit.dto";

@Injectable()
export class UnitsService {
  constructor(
    @InjectRepository(KulUnit)
    private readonly repo: Repository<KulUnit>,
  ) {}

  async create({ name }: CreateUnitDto): Promise<UnitDto> {
    const unit = KulUnit.create({ name: name });

    try {
      const createdUnit = await this.repo.save(unit);
      return UnitDto.fromEntity(createdUnit);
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
      repo: this.repo,
      select: UnitDto.Select,
      params,
      queryFields: ["name"],
    });

    const response: FindManyResponse<KulUnit> = { data, total, offset };
    if (typeof limit === "number") response.limit = limit;
    return response;
  }

  findOneById(id: number): Promise<UnitDto | null> {
    return this.repo.findOne({
      where: { id },
      select: UnitDto.Select,
    });
  }

  async updateById(id: number, updateUnitDto: UpdateUnitDto): Promise<UnitDto> {
    const unit = await this.repo.findOneBy({ id });
    if (!unit) throw new NotFoundException();

    const updatedUnit = this.repo.merge(unit, updateUnitDto);
    try {
      const savedUnit = await this.repo.save(updatedUnit);
      return UnitDto.fromEntity(savedUnit);
    } catch (err) {
      conflictBoundary(err);
      throw new InternalServerErrorException(err);
    }
  }

  async deleteUnit(id: number): Promise<void> {
    const unit = await this.repo.findOneBy({ id });
    if (!unit) throw new NotFoundException();

    await this.repo.remove(unit);
    return;
  }
}
