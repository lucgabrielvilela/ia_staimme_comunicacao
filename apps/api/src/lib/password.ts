import { randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>;

const KEY_LENGTH = 64;

/** Gera um hash no formato `scrypt$<salt>$<hash>` (base64). */
export async function hashSecret(secret: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scryptAsync(secret, salt, KEY_LENGTH);
  return `scrypt$${salt.toString('base64')}$${hash.toString('base64')}`;
}

/** Compara em tempo constante. Hash ausente ou malformado nunca confere. */
export async function verifySecret(secret: string, stored: string | null): Promise<boolean> {
  const [algo, saltB64, hashB64] = stored?.split('$') ?? [];
  if (algo !== 'scrypt' || !saltB64 || !hashB64) {
    // Faz o trabalho mesmo assim para não revelar, pelo tempo, se o usuário existe.
    await scryptAsync(secret, randomBytes(16), KEY_LENGTH);
    return false;
  }
  const expected = Buffer.from(hashB64, 'base64');
  const actual = await scryptAsync(secret, Buffer.from(saltB64, 'base64'), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** Sem caracteres ambíguos (0/O, 1/I/L). */
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

/** Código de primeiro acesso com 8 caracteres. */
export function generateInviteCode(): string {
  return Array.from({ length: 8 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('');
}
