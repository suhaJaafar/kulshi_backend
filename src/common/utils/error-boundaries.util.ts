import { ConflictException, Logger } from "@nestjs/common";

const logger = new Logger("Conflict Boundary");

export function conflictBoundary(error: any) {
  const pgUniqueViolationCode = "23505";
  if (error?.code === pgUniqueViolationCode) {
    logger.error(error);
    throw new ConflictException();
  }
}
