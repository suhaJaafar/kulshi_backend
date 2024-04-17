import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsIn, IsOptional, IsString } from "class-validator";
import { Transform } from "class-transformer";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { UserGender, UserRole } from "@app/enums";
import { User } from "@app/entities/user.entity";
import { findManyDto } from "@app/dto/find-many.dto";
import { parseUserRoles } from "@app/utils";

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
  @IsEnum(UserGender)
  @ApiProperty({
    nullable: true,
    enum: UserGender,
    enumName: "UserGender",
    required: false,
  })
  gender?: UserGender;
}
export class FindManyUsersDto extends findManyDto<User>(User) {}
