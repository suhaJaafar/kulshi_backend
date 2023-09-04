import { PaginationQueryDto } from '../../common/dto/pagination-query.dto/pagination-query.dto';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PhoneNumber } from '../entities/phone-number.entity';
import { findManyDto } from 'src/common/dto/find-many.dto';

const PhoneNumberProps: Array<keyof PhoneNumber> = [
  'countryCode',
  'phoneNumber',
  'user',
  'shop',
  'createdAt',
  'updatedAt',
];

export class FindPhoneNumbersQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(PhoneNumberProps)
  @ApiProperty({ required: false, type: String })
  orderBy?: keyof PhoneNumber;
}
export class FindManyPhoneNumbersDto extends findManyDto<PhoneNumber>(
  PhoneNumber,
) {}
