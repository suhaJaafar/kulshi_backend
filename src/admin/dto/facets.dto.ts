import { ApiProperty } from "@nestjs/swagger";

export class FacetsDto {
  @ApiProperty({ type: "integer" })
  users: number;

  @ApiProperty({ type: "integer" })
  shops: number;

  @ApiProperty({ type: "integer" })
  shopRequests: number;
}
