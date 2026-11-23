import { Injectable } from '@nestjs/common';
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'crypto';
import { promisify } from 'util';

const scrypt = promisify(scryptCallback);
const KEY_LENGTH = 64;
const SALT_LENGTH = 16;
const HASH_PREFIX = 'scrypt';

@Injectable()
export class PasswordHasher {
  async hash(plainPassword: string): Promise<string> {
    const salt = randomBytes(SALT_LENGTH).toString('hex');
    const derivedKey = (await scrypt(plainPassword, salt, KEY_LENGTH)) as Buffer;
    return `${HASH_PREFIX}$${salt}$${derivedKey.toString('hex')}`;
  }

  async verify(plainPassword: string, storedHash: string): Promise<boolean> {
    const parts = storedHash.split('$');
    if (parts.length !== 3 || parts[0] !== HASH_PREFIX) {
      return false;
    }

    const [, salt, hashHex] = parts;
    const expectedBuffer = Buffer.from(hashHex, 'hex');
    if (expectedBuffer.length !== KEY_LENGTH) {
      return false;
    }

    const derivedKey = (await scrypt(plainPassword, salt, KEY_LENGTH)) as Buffer;
    return timingSafeEqual(expectedBuffer, derivedKey);
  }
}
