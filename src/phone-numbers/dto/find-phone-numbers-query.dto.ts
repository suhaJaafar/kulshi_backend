import { PaginationQueryDto } from '../../common/dto/pagination-query.dto/pagination-query.dto';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PhoneNumber } from '../entities/phone-number.entity';
import { findManyDto } from 'src/common/dto/find-many.dto';

const OrderProps: Array<keyof PhoneNumber> = [
  'id',
  'countryCode',
  'phoneNumber',
  'phoneVerified',
  'createdAt',
  'updatedAt',
];

export class FindPhoneNumbersQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof PhoneNumber;
}
export class FindManyPhoneNumbersDto extends findManyDto<PhoneNumber>(
  PhoneNumber,
) {}
