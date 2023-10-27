import { ApiProperty } from "@nestjs/swagger";

export class GetSeedDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  createdAt: string;

  @ApiProperty()
  category: number;

  @ApiProperty()
  user: string;

  @ApiProperty()
  shop: string;

  @ApiProperty()
  service: number;

  @ApiProperty()
  unit: number;

  @ApiProperty()
  bundle: number;

  @ApiProperty()
  image: number;

  @ApiProperty()
  openingHour: number;

  @ApiProperty()
  phoneNumber: number;

  @ApiProperty()
  location: number;
}
