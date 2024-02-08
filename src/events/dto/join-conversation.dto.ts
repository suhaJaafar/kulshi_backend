import { IsUUID } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class JoinConversationDto {
  @IsUUID()
  @ApiProperty({
    type: String,
    format: "uuid",
    description: "The ID of the shop that the user intends to chat with",
  })
  shopId: string;
}
