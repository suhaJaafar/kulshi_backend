import { ApiProperty } from "@nestjs/swagger";
import { Express } from "express";
import { IsNotEmpty, IsString } from "class-validator";

export class CreateTextMessageDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  content: string;
}

export class CreateMediaMessage {
  @ApiProperty({
    type: "string",
    format: "binary",
    required: false,
    nullable: true,
  })
  file?: Express.Multer.File | Buffer;
}
