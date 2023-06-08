// export class CreateServiceDto {}

import { IsNumber, IsString } from 'class-validator';

export class CreateServiceDto {
  @IsString()
  readonly name: string;

  @IsString()
  readonly description: string;

  @IsNumber()
  readonly cost: number;

  @IsString()
  readonly unit: string;
}
