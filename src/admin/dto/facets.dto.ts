import { ApiProperty } from "@nestjs/swagger";

export class FacetsDto {
  @ApiProperty()
  users: number;

  @ApiProperty()
  shops: number;

  @ApiProperty()
  shopRequests: number;
}
