import { AuthProvider } from '@moviehub/shared';

export const OAUTH_PROVIDER = Symbol('OAUTH_PROVIDER');

export interface OAuthUserProfile {
  provider: AuthProvider;
  providerAccountId: string;
  email: string;
  emailVerified: boolean;
  displayName: string;
  avatarUrl?: string;
}

export interface OAuthProvider {
  readonly provider: AuthProvider;
  verifyToken(token: string): Promise<OAuthUserProfile>;
}
