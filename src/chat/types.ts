// TODO: Create an entity and DTO for the chat message
class ChatMessage {
  message: string;
}

export interface ChatEvents {
  newMessage: (payload: ChatMessage) => void;
}
