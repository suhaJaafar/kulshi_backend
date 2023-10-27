import { ApiProperty } from "@nestjs/swagger";
import { IsIn, IsOptional, IsString } from "class-validator";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { GoogleAccount } from "@app/entities/google-account.entity";
import { findManyDto } from "@app/dto/find-many.dto";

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
