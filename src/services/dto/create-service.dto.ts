import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { ServiceStatus } from '../enums';

export class CreateServiceDto {
  @ApiProperty({ example: 'Service Name' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ example: 'Service Summay' })
  @IsNotEmpty()
  @IsString()
  summay: string;

  @ApiProperty({ example: 'Service Description' })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({ example: 199 })
  @IsNotEmpty()
  @IsNumber()
  cost: number;

  @IsEnum(ServiceStatus)
  @ApiProperty({ example: 'AVAILABLE' })
  @IsNotEmpty()
  serviceStatus: ServiceStatus;

  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsNumber()
  unitId: number;

  @ApiProperty({ type: 'string', format: 'binary' })
  cover: Express.Multer.File;

  @ApiProperty({ example: 'Shop ID' })
  @IsNotEmpty()
  @IsString()
  shopId: string;
}
