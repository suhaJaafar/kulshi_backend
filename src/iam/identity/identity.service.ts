import { Injectable } from '@nestjs/common';
import { UserRole } from '../../users/enums';
import { ActiveUserData } from '../interfaces/active-user-data.interface';
import { UsersService } from '../../users/users.service';

@Injectable()
export class IdentityService {
  constructor(private readonly usersService: UsersService) {}

  async isUserAdmin(activeUser: ActiveUserData) {
    const user = await this.usersService.findOneById(activeUser.sub);
    if (!user) return false;
    return user.roles.includes(UserRole.ADMIN);
  }
}
