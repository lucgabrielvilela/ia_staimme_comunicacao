import { SignJWT, jwtVerify } from 'jose';
import { userRoleSchema, type UserRole } from '@staimme/shared';

const ISSUER = 'staimme-api';
const EXPIRATION = '8h';

export interface TokenPayload {
  userId: string;
  role: UserRole;
}

export interface TokenService {
  sign(payload: TokenPayload): Promise<string>;
  /** Retorna o payload ou `null` se o token for inválido ou expirado. */
  verify(token: string): Promise<TokenPayload | null>;
}

export function createTokenService(secret: string): TokenService {
  const key = new TextEncoder().encode(secret);

  return {
    sign({ userId, role }) {
      return new SignJWT({ role })
        .setProtectedHeader({ alg: 'HS256' })
        .setSubject(userId)
        .setIssuer(ISSUER)
        .setIssuedAt()
        .setExpirationTime(EXPIRATION)
        .sign(key);
    },
    async verify(token) {
      try {
        const { payload } = await jwtVerify(token, key, { issuer: ISSUER, algorithms: ['HS256'] });
        const role = userRoleSchema.safeParse(payload.role);
        if (!payload.sub || !role.success) return null;
        return { userId: payload.sub, role: role.data };
      } catch {
        return null;
      }
    },
  };
}
