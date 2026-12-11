import { bytesToBase64, base64ToBytes, bytesToHex } from '../internal.js';
import { hash, digest, sha256, sha512, hmac, compare, compareHash, verify } from '../hashing/index.js';

async function deriveAesKey(password, salt, iterations = 150000) {
  const baseKey = await globalThis.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return globalThis.crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export const crypto = {
  hash,
  digest,
  sha256,
  sha512,
  hmac,
  compare,
  compareHash,
  verify,

  /** Encrypt a string or JSON-serializable value with AES-256-GCM */
  async encrypt(value, password, iterations = 150000) {
    const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
    const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveAesKey(password, salt, iterations);
    const plaintext = typeof value === 'string' ? value : JSON.stringify(value);
    const ciphertext = await globalThis.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      new TextEncoder().encode(plaintext)
    );
    return `v1.${iterations}.${bytesToBase64(salt)}.${bytesToBase64(iv)}.${bytesToBase64(new Uint8Array(ciphertext))}`;
  },

  /** Decrypt a payload produced by `crypto.encrypt` */
  async decrypt(payload, password, { parseJson = false } = {}) {
    const parts = String(payload).split('.');
    if (parts.length !== 5 || parts[0] !== 'v1') {
      throw new Error('Invalid encrypted payload format');
    }
    const iterations = Number(parts[1]);
    const salt = base64ToBytes(parts[2]);
    const iv = base64ToBytes(parts[3]);
    const data = base64ToBytes(parts[4]);

    const key = await deriveAesKey(password, salt, iterations);
    const decrypted = await globalThis.crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
    const text = new TextDecoder().decode(decrypted);
    return parseJson ? JSON.parse(text) : text;
  },

  randomBytes(length = 16) {
    const buf = new Uint8Array(length);
    globalThis.crypto.getRandomValues(buf);
    return buf;
  },

  /** Inclusive for integers, [min, max) for floats. Set { secure: true } for CSPRNG. */
  randomNumber(min = 0, max = 1, { integer = true, secure = false } = {}) {
    if (min > max) [min, max] = [max, min];

    if (!secure) {
      return integer
        ? Math.floor(Math.random() * (max - min + 1)) + min
        : Math.random() * (max - min) + min;
    }

    const buf = new Uint32Array(1);
    if (!integer) {
      globalThis.crypto.getRandomValues(buf);
      return (buf[0] / 0x100000000) * (max - min) + min;
    }

    const range = max - min + 1;
    const maxUnbiased = Math.floor(0x100000000 / range) * range;
    let rand;
    do {
      globalThis.crypto.getRandomValues(buf);
      rand = buf[0];
    } while (rand >= maxUnbiased);

    return min + (rand % range);
  },

  randomId(bytes = 16) {
    return bytesToHex(this.randomBytes(bytes));
  },

  uuid() {
    if (typeof globalThis.crypto?.randomUUID === 'function') return globalThis.crypto.randomUUID();
    const b = this.randomBytes(16);
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    const hex = bytesToHex(b);
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  },
};