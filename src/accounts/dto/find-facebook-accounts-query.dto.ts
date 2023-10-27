import { IsIn, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { findManyDto } from "@app/dto/find-many.dto";
import { FacebookAccount } from "@app/entities/facebook-account.entity";

const OrderProps: Array<keyof FacebookAccount> = [
  "email",
  "facebookId",
  "emailVerified",
  "picture",
  "createdAt",
  "updatedAt",
];

export class FindFacebookAccountsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof FacebookAccount;
}
export class FindManyFacebookAccountsDto extends findManyDto<FacebookAccount>(
  FacebookAccount,
) {}
