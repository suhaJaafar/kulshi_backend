import { Controller, Get, Param } from "@nestjs/common";
import { ApiOperation, ApiParam } from "@nestjs/swagger";

@Controller("conversation")
export class ChatConversationController {
  @Get("by-id/:id")
  @ApiOperation({
    summary: "Get conversation",
    operationId: "getConversation",
  })
  @ApiParam({
    name: "id",
    type: Number,
    required: true,
  })
  getConversation(@Param("id") id: number) {
    return `conversation ${id}`;
  }

  @Get("owned")
  @ApiOperation({
    summary: "Get own conversation",
    operationId: "getOwnConversation",
  })
  getOwnConversation() {
    return "own conversation";
  }
}
