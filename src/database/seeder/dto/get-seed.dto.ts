import { ApiProperty } from '@nestjs/swagger';

export class GetSeedDto {
  @ApiProperty({ type: Number })
  id: number;

  @ApiProperty({ type: String })
  createdAt: string;

  @ApiProperty({ type: Number })
  category: number | null;

  @ApiProperty({ type: String })
  user: string | null;

  @ApiProperty({ type: String })
  shop: string | null;

  @ApiProperty({ type: Number })
  service: number | null;

  @ApiProperty({ type: Number })
  unit: number;

  @ApiProperty({ type: Number })
  bundle: number | null;

  @ApiProperty({ type: Number })
  image: number | null;

  @ApiProperty({ type: Number })
  openingHour: number | null;

  @ApiProperty({ type: Number })
  phoneNumber: number | null;

  @ApiProperty({ type: Number })
  location: number | null;
}
