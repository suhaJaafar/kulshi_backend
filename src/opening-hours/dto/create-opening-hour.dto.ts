import { ApiProperty, PickType } from "@nestjs/swagger";
import { OpeningHour } from "@app/entities/opening-hour.entity";
import { IsNotEmpty, IsString, Matches } from "class-validator";
import { TimeRegex } from "@app/constants";

export class CreateOpeningHourDto extends PickType(OpeningHour, [
  "openFrom",
  "openTo",
  "day",
]) {}

export class CreateOpeningHourV2Dto extends PickType(OpeningHour, ["day"]) {
  @ApiProperty({ example: "08:00" })
  @IsString()
  @IsNotEmpty()
  @Matches(TimeRegex)
  openFrom: string;

  @ApiProperty({ example: "17:00" })
  @IsString()
  @IsNotEmpty()
  @Matches(TimeRegex)
  openTo: string;
}
