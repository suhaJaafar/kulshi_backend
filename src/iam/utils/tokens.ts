import { AuthTokens } from '../authentication/google/google-authentication.service';
import { CookieOptions, Request, Response } from 'express';
import {
  ACCESS_TOKEN_COOKIE_NAME,
  REFRESH_TOKEN_COOKIE_NAME,
} from '../iam.constants';
import { User } from '../../users/entities/user.entity';
import { UserRole } from '../../users/enums';
import { ForbiddenException } from '@nestjs/common';
import { HeaderAcceptOptions } from '../../common/enums';

export function returnTokensInPreferredFormat(
  accept: HeaderAcceptOptions,
  tokens: AuthTokens,
  response: Response,
  backendURL: string,
): Response {
  // Return response as JSON when requested
  if (accept === HeaderAcceptOptions.JSON) return response.json(tokens).end();

  const cookieOptions: CookieOptions = {
    httpOnly: true,
    signed: true,
    secure: backendURL.startsWith('https://'),
    sameSite: false,
  };
  response.cookie(ACCESS_TOKEN_COOKIE_NAME, tokens.accessToken, cookieOptions);
  response.cookie(
    REFRESH_TOKEN_COOKIE_NAME,
    tokens.refreshToken,
    cookieOptions,
  );
  return response.end();
}

export function restrictUserAccessToRoles(
  user: User,
  restrictToRoles?: UserRole[],
): void {
  if (restrictToRoles && !user.roles.some((r) => restrictToRoles.includes(r))) {
    console.log(user.roles, restrictToRoles);
    throw new ForbiddenException('Access denied! Contact administrator');
  }
  return;
}

export function getRestrictedRoles(
  request: Request,
  adminPanelURL: string,
): UserRole[] | undefined {
  const isAdminPanel = request.headers['origin'] === adminPanelURL;

  if (isAdminPanel) return [UserRole.ADMIN];
  return undefined;
}
