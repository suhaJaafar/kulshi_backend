import { Point } from "typeorm";
import { ApiProperty } from "@nestjs/swagger";

export class GeographyDto implements Point {
  @ApiProperty({ default: "Point" })
  type: "Point";

  @ApiProperty({
    type: Number,
    format: "double",
    isArray: true,
    example: [-73.935242, 40.73061],
  })
  coordinates: [number, number];
}
