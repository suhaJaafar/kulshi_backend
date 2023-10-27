import { Request } from "express";

export function extractTokenFromHeader(request: Request): string | undefined {
  const [, token] = request.headers.authorization?.split(" ") ?? [];
  return token;
}
