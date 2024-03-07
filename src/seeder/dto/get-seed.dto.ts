import { ApiProperty } from "@nestjs/swagger";

export class GetSeedDto {
  @ApiProperty({ type: "integer" })
  id: number;

  @ApiProperty()
  createdAt: string;

  @ApiProperty({ type: "integer" })
  category: number;

  @ApiProperty()
  user: string;

  @ApiProperty()
  shop: string;

  @ApiProperty({ type: "integer" })
  service: number;

  @ApiProperty({ type: "integer" })
  unit: number;

  @ApiProperty({ type: "integer" })
  bundle: number;

  @ApiProperty({ type: "integer" })
  image: number;

  @ApiProperty({ type: "integer" })
  openingHour: number;

  @ApiProperty({ type: "integer" })
  phoneNumber: number;

  @ApiProperty({ type: "integer" })
  location: number;
}
