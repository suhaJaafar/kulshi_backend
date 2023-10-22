import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { REQUEST_USER_KEY } from "../iam.constants";
import { ActiveUserData } from "../interfaces/active-user-data.interface";
import { UserRole } from "../../users/enums";

export const ActiveUser = createParamDecorator(
  (
    field: keyof ActiveUserData | undefined,
    ctx: ExecutionContext,
  ): ActiveUserData | string | UserRole[] | undefined => {
    const request = ctx.switchToHttp().getRequest();
    const user: ActiveUserData | undefined = request[REQUEST_USER_KEY];

    if (field) return user?.[field] satisfies string | undefined | UserRole[];
    return user satisfies ActiveUserData | undefined;
  },
);
