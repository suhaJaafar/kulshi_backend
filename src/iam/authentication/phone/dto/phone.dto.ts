import {
  IsEnum,
  IsInt,
  IsMobilePhone,
  IsOptional,
  IsPositive,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ChannelEnum } from '../channelEnum';

export class PhoneDto {
  @IsInt()
  @IsPositive()
  @ApiProperty({ example: 964 })
  countryCode: number;

  @IsMobilePhone()
  @ApiProperty({ example: '7701123456' })
  phoneNumber: string;

  @IsEnum(ChannelEnum)
  @IsOptional()
  @ApiProperty({ enum: ChannelEnum, default: ChannelEnum.Sms })
  channel?: ChannelEnum;
}
