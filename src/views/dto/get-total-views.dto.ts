import { ApiProperty } from "@nestjs/swagger";

export class GetTotalViewsDto {
  @ApiProperty({ description: "Total views" })
  total: number;
}
