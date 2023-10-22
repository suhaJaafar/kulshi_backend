import { PaginationQueryDto } from "../../common/dto/pagination-query.dto/pagination-query.dto";
import { Gender, UserRole } from "../enums";
import { IsEnum, IsIn, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { User } from "../entities/user.entity";
import { findManyDto } from "src/common/dto/find-many.dto";
import { parseUserRoles } from "../../common/utils/parsers.util";

const OrderProps: Array<keyof User> = [
  "givenName",
  "familyName",
  "email",
  "gender",
  "roles",
  "createdAt",
  "updatedAt",
];

export class FindUsersQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof User;

  @IsOptional()
  @IsEnum(UserRole, { each: true })
  @Transform(parseUserRoles)
  @ApiProperty({ enum: UserRole, isArray: true, required: false })
  roles?: UserRole[];

  @IsOptional()
  @IsEnum(UserRole, { each: true })
  @Transform(parseUserRoles)
  @ApiProperty({ enum: UserRole, isArray: true, required: false })
  excludeRoles?: UserRole[];

  @IsOptional()
  @IsEnum(Gender)
  @ApiProperty({ enum: Gender, required: false })
  gender?: Gender;
}
export class FindManyUsersDto extends findManyDto<User>(User) {}
