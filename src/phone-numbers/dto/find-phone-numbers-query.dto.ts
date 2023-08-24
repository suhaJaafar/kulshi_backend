import { PaginationQueryDto } from '../../common/dto/pagination-query.dto/pagination-query.dto';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PhoneNumber } from '../entities/phone-number.entity';

const PhoneNumberProps: Array<keyof PhoneNumber> = [
  'post_code',
  'phone_number',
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

export class FindManyPhoneNumbersDto implements FindManyResponse<PhoneNumber> {
  @ApiProperty({ type: [PhoneNumber] })
  data: PhoneNumber[];

  @ApiProperty()
  total: number;

  @ApiProperty()
  offset: number;

  @ApiProperty()
  limit: number;
}
