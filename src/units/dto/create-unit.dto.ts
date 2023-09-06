import { PickType } from '@nestjs/swagger';
import { KulUnit } from '../entities/unit.entity';

export class CreateUnitDto extends PickType(KulUnit, ['name']) {}
