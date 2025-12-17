import { UserRole } from '../enums/user-role.enum';

export interface ActiveUserData {
  id: string;
  email: string;
  role: UserRole;
  tokenId: string;
}

