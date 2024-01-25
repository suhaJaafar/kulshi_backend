// TODO: Create an entity and DTO for the chat message

class ChatMessage {
  message: string;
}

export class ChatEvents {
  chatMessage: (payload: ChatMessage) => void;
}
