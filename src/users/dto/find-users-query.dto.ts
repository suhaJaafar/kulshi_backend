import { PaginationQueryDto } from '../../common/dto/pagination-query.dto/pagination-query.dto';
import { Gender, UserRole } from '../enums';
import { IsEnum, IsIn, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { User } from '../entities/user.entity';

const UserProps: Array<keyof User> = [
  'givenName',
  'familyName',
  'email',
  'gender',
  'roles',
  'createdAt',
  'updatedAt',
];

export class FindUsersQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(UserProps)
  @ApiProperty({ required: false, type: String })
  orderBy?: keyof User;

  @ApiProperty({ enum: UserRole, isArray: true, required: false })
  @IsEnum(UserRole, { each: true })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return [value];
    }
    return value;
  })
  roles?: UserRole[];

  @ApiProperty({ enum: UserRole, isArray: true, required: false })
  @IsEnum(UserRole, { each: true })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return [value];
    }
    return value;
  })
  excludeRoles?: UserRole[];

  @IsEnum(Gender)
  @IsOptional()
  @ApiProperty({ enum: Gender, required: false })
  gender?: Gender;
}

export class FindManyUsersDto implements FindManyResponse<User> {
  @ApiProperty({ type: [User] })
  data: User[];

  @ApiProperty()
  total: number;

  @ApiProperty()
  offset: number;

  @ApiProperty()
  limit: number;
}
