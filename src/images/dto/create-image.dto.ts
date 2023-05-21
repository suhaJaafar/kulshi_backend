import { IsUrl, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateImageDto {
  @IsUrl()
  @ApiProperty({ type: String, example: 'https://path.to/image' })
  url: string;

  @IsUUID()
  @ApiProperty({ name: 'userId', type: 'string', format: 'uuid' })
  userId: string;
}
