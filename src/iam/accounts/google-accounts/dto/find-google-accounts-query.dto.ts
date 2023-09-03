import { PaginationQueryDto } from '../../../../common/dto/pagination-query.dto/pagination-query.dto';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { GoogleAccount } from '../entities/google-account.entity';
import { findManyDto } from 'src/common/dto/find-many.dto';

const GoogleAccountProps: Array<keyof GoogleAccount> = [
  'email',
  'googleId',
  'emailVerified',
  'picture',
  'createdAt',
  'updatedAt',
];

export class FindGoogleAccountsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(GoogleAccountProps)
  @ApiProperty({ required: false, type: String })
  orderBy?: keyof GoogleAccount;
}
export class FindManyGoogleAccountsDto extends findManyDto<GoogleAccount>(
  GoogleAccount,
) {}
