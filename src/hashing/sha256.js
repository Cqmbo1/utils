import { toBuffer, bytesToHex } from '../internal.js';

function requireSubtle() {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Web Crypto API (crypto.subtle) requires HTTPS or localhost.');
  }
  return globalThis.crypto.subtle;
}

export async function hash(value, algorithm = 'SHA-256') {
  const hashBuffer = await requireSubtle().digest(algorithm, toBuffer(value));
  return bytesToHex(new Uint8Array(hashBuffer));
}

export const digest = hash;
export const sha256 = (value) => hash(value, 'SHA-256');
export const sha512 = (value) => hash(value, 'SHA-512');

/** Generate an HMAC hex digest */
export async function hmac(value, secret, algorithm = 'SHA-256') {
  const subtle = requireSubtle();
  const key = await subtle.importKey(
    'raw',
    toBuffer(secret),
    { name: 'HMAC', hash: algorithm },
    false,
    ['sign']
  );
  const sig = await subtle.sign('HMAC', key, toBuffer(value));
  return bytesToHex(new Uint8Array(sig));
}