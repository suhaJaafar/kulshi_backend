import { ConflictException } from '@nestjs/common';

export function conflictBoundary(error: any) {
  const pgUniqueViolationCode = '23505';
  if (error?.code === pgUniqueViolationCode) {
    console.error(error);
    throw new ConflictException();
  }
}
