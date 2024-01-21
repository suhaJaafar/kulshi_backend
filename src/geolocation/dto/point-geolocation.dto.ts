import { Point } from "typeorm";
import { IsString, Matches, IsNotEmpty, IsInt, Length } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class KulGeoLocationPoint implements Point {
  @ApiProperty({ type: String, example: "Point", default: "Point" })
  @IsString()
  @Matches("Point")
  type: "Point";

  @ApiProperty({ type: [Number], example: [3.4772, 2.4342] })
  @IsNotEmpty()
  @IsInt({ each: true })
  @Length(2, 2)
  coordinates: number[];
}
