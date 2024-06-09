import { IsIn, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { findManyDto } from "@app/dto/find-many.dto";
import { AppleAccount } from "@app/entities/apple-account.entity";

const OrderProps: Array<keyof AppleAccount> = [
  "email",
  "appleId",
  "emailVerified",
  "createdAt",
  "updatedAt",
];

export class FindAppleAccountsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof AppleAccount;
}
export class FindManyAppleAccountsDto extends findManyDto<AppleAccount>(
  AppleAccount,
) {}
