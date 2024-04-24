import { UnitDto } from "@app/dto/Unit.dto";
import { Service } from "@app/entities/service.entity";
import { ApiProperty, PickType } from "@nestjs/swagger";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";

export class ServiceOrderDto extends PickType(Service, [
    "id",
    "name",
    "description",
    "price",
    "priceTo",
    "updatedAt"
  ]) {
    @ApiProperty({ type: UnitDto, nullable: true })
    unit?: UnitDto;
  
    static get Select(): FindOptionsSelect<Service> {
      return {
        id: true,
        name: true,
        description: true,
        price: true,
        priceTo: true,
        updatedAt: true
      };
    }
  
    static get Relations(): FindOptionsRelations<Service> {
      return {
        unit: true,
      };
    }
  
    static fromEntity(entity: Service): ServiceOrderDto {
      return {
        id: entity.id,
        name: entity.name,
        description: entity.description,
        price: entity.price,
        priceTo: entity.priceTo,
        updatedAt: entity.updatedAt,
        unit: entity.unit ? UnitDto.fromEntity(entity.unit) : undefined,
      };
    }
  }