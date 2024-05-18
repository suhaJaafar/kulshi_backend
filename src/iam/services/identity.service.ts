import { Injectable } from "@nestjs/common";
import { UserRole } from "@app/enums";
import { UsersService } from "@app/services/users.service";

@Injectable()
export class IdentityService {
  constructor(private readonly usersService: UsersService) {}

  async isUserAdmin(activeUser: ActiveUserData) {
    const user = await this.usersService.findOneById(activeUser.sub);
    if (!user) return false;
    return user.roles.includes(UserRole.Admin);
  }
}
