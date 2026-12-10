import { Role } from '../enums';

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  role: Role;
  isEmailVerified: boolean;
  createdAt: string;
}

export interface AuthSessionData {
  accessToken: string;
  user: AuthUser;
}
