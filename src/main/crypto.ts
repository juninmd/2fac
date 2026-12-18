import * as crypto from 'crypto';
import * as argon2 from 'argon2';
import { EncryptedBackup } from './types';

const ENCRYPTION_ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32;
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;
// Pinned to the argon2 package defaults used so far: changing any value changes every derived key.
const ARGON2_PARAMS = { memoryCost: 65536, timeCost: 3, parallelism: 4 } as const;

export const getArgonKey = async (password: string, salt: Buffer): Promise<Buffer> => {
    const hash = await argon2.hash(password, {
        type: argon2.argon2id,
        ...ARGON2_PARAMS,
        salt,
        hashLength: KEY_LENGTH,
        raw: true
    });
    return hash;
};

import * as bcrypt from 'bcrypt';

export const legacyHashPassword = async (password: string, salt: string): Promise<string> => {
    const saltBuffer = Buffer.from(salt, 'hex');
    const key = await getArgonKey(password, saltBuffer);
    return crypto.createHash('sha256').update(key).digest('hex');
};

export const hashPassword = async (password: string, _salt: string): Promise<string> => {
    return bcrypt.hash(password, 12);
};

export const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
    return bcrypt.compare(password, hash);
};

export interface StoredMasterPassword {
    hash: string;
    salt: string;
}

/** Accepts both bcrypt hashes and legacy sha256(argon2) hashes still stored by older installs. */
export const verifyStoredMasterPassword = async (
    password: string,
    saved: StoredMasterPassword
): Promise<boolean> => {
    const isBcrypt = saved.hash.startsWith('$2b$') || saved.hash.startsWith('$2a$') || saved.hash.startsWith('$2y$');
    return isBcrypt
        ? verifyPassword(password, saved.hash)
        : (await legacyHashPassword(password, saved.salt)) === saved.hash;
};

export const encryptDataWithKey = (data: string, key: Buffer): EncryptedBackup => {
    const salt = crypto.randomBytes(32);
    const iv = crypto.randomBytes(IV_LENGTH);

    const cipher = crypto.createCipheriv(ENCRYPTION_ALGORITHM, key, iv);
    let encrypted = cipher.update(data, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag();

    return {
        version: 1,
        salt: salt.toString('hex'),
        iv: iv.toString('hex'),
        authTag: authTag.toString('hex'),
        data: encrypted,
    };
};

// Without authTagLength, GCM accepts tags as short as 4 bytes, which weakens integrity.
const createGcmDecipher = (key: Buffer, iv: Buffer, authTag: Buffer): crypto.DecipherGCM => {
    if (authTag.length !== AUTH_TAG_LENGTH) {
        throw new Error('Invalid authentication tag length');
    }
    const decipher = crypto.createDecipheriv(ENCRYPTION_ALGORITHM, key, iv, { authTagLength: AUTH_TAG_LENGTH });
    decipher.setAuthTag(authTag);
    return decipher;
};

export const decryptDataWithKey = (backup: EncryptedBackup, key: Buffer): string => {
    const iv = Buffer.from(backup.iv, 'hex');
    const authTag = Buffer.from(backup.authTag, 'hex');

    const decipher = createGcmDecipher(key, iv, authTag);

    let decrypted = decipher.update(backup.data, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
};

export const encryptData = async (data: string, password: string): Promise<EncryptedBackup> => {
    const salt = crypto.randomBytes(32);
    const key = await getArgonKey(password, salt);
    const iv = crypto.randomBytes(IV_LENGTH);

    const cipher = crypto.createCipheriv(ENCRYPTION_ALGORITHM, key, iv);
    let encrypted = cipher.update(data, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag();

    return {
        version: 1,
        salt: salt.toString('hex'),
        iv: iv.toString('hex'),
        authTag: authTag.toString('hex'),
        data: encrypted,
    };
};

export const decryptData = async (backup: EncryptedBackup, password: string): Promise<string> => {
    const salt = Buffer.from(backup.salt, 'hex');
    const iv = Buffer.from(backup.iv, 'hex');
    const authTag = Buffer.from(backup.authTag, 'hex');

    const key = await getArgonKey(password, salt);
    const decipher = createGcmDecipher(key, iv, authTag);

    let decrypted = decipher.update(backup.data, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
};

export const validateEncryptedBackup = (data: unknown): data is EncryptedBackup => {
    if (typeof data !== 'object' || data === null) return false;
    const backup = data as Record<string, unknown>;
    return (
        typeof backup.version === 'number' &&
        typeof backup.salt === 'string' &&
        typeof backup.iv === 'string' &&
        typeof backup.authTag === 'string' &&
        typeof backup.data === 'string'
    );
};
