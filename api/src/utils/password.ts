import crypto from 'crypto';

function sha256(password: string): string {
  return crypto.createHash('sha256').update(password + 'legal-platform-salt-2026').digest('hex');
}

export function hashPassword(password: string): string {
  return sha256(password);
}

export function verifyPassword(password: string, hash: string): boolean {
  return sha256(password) === hash;
}

export const DEMO_PASSWORD_HASH = sha256('123456');
