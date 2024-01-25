import { Socket } from "socket.io/dist/socket";
import { ExtendedError } from "socket.io/dist/namespace";

export function WSAuthMiddleware(
  socket: Socket,
  next: (err?: ExtendedError) => void,
) {
  next();
}
