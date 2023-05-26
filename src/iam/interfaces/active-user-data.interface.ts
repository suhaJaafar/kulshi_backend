import { UserRole } from '../../users/enums';

export interface ActiveUserData {
  sub: string;
  role: UserRole;
}
