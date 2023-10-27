import { IsIn, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { PhoneNumber } from "@app/entities/phone-number.entity";
import { findManyDto } from "@app/dto/find-many.dto";

const OrderProps: Array<keyof PhoneNumber> = [
  "id",
  "countryCode",
  "phoneNumber",
  "phoneVerified",
  "createdAt",
  "updatedAt",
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
