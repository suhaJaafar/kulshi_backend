import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';
import { ServiceStatus } from '../enums';

export class CreateServiceDto {
  @ApiProperty({ example: 'Service Name' })
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'Service Summay' })
  @IsNotEmpty()
  summay: string;

  @ApiProperty({ example: 'Service Description' })
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: 'Service Cost' })
  @IsNotEmpty()
  cost: string;

  @IsEnum(ServiceStatus)
  @ApiProperty({ example: 'AVAILABLE' })
  @IsNotEmpty()
  serviceStatus: ServiceStatus;

  @ApiProperty({ type: Number })
  @IsNotEmpty()
  unitId: number;

  @ApiProperty({ type: 'string', format: 'binary' })
  cover: Express.Multer.File;
}
