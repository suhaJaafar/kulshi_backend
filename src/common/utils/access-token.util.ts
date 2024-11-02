import { Request } from "express";
import type { Socket } from "socket.io";
import { ACCESS_TOKEN_COOKIE_NAME } from "@app/constants";
import * as cookieParser from "cookie-parser";
import * as cookie from "cookie";

export function extractTokenFromHeader(request: Request): string | undefined {
  const [, token] = request.headers.authorization?.split(" ") ?? [];
  return token;
}

export function extractTokenFromCookie(request: Request): string | undefined {
  if (!request.signedCookies) return undefined;
  const accessToken = request.signedCookies[ACCESS_TOKEN_COOKIE_NAME];
  try {
    return accessToken;
  } catch (_) {
    // Do nothing
  }
  return undefined;
}

export function extractTokenFromSocket(socket: Socket): string | undefined {
  const authHeader = socket.handshake.headers.authorization;
  const [, token] = authHeader?.split(" ") ?? [];
  return token;
}

export function extractTokenFromSocketCookie(socket: Socket): string | undefined {
  const cookies = cookie.parse(socket.handshake.headers.cookie ?? "");
  const { [ACCESS_TOKEN_COOKIE_NAME]: cookieToken } = cookieParser.signedCookies(
    cookies,
    process.env.JWT_SECRET ?? "",
  );
  if (!cookieToken) return;
  return cookieToken;
}
