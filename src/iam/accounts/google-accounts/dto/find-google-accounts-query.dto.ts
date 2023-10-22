import { PaginationQueryDto } from "../../../../common/dto/pagination-query.dto/pagination-query.dto";
import { IsIn, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { GoogleAccount } from "../entities/google-account.entity";
import { findManyDto } from "src/common/dto/find-many.dto";

const OrderProps: Array<keyof GoogleAccount> = [
  "email",
  "googleId",
  "emailVerified",
  "picture",
  "createdAt",
  "updatedAt",
];

export class FindGoogleAccountsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof GoogleAccount;
}
export class FindManyGoogleAccountsDto extends findManyDto<GoogleAccount>(
  GoogleAccount,
) {}
