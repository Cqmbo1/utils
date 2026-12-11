import { hash } from './sha256.js';

/** Constant-time string/digest comparison */
export function compare(hashA, hashB, { ignoreCase = true } = {}) {
  if (typeof hashA !== 'string' || typeof hashB !== 'string') return false;
  let a = hashA.trim();
  let b = hashB.trim();
  if (ignoreCase) {
    a = a.toLowerCase();
    b = b.toLowerCase();
  }
  const len = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < len; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

/** v2.1.0-compatible constant-time verification: hashes `rawValue` and compares to `expectedHash` */
export async function compareHash(rawValue, expectedHash, algorithm = 'SHA-256') {
  if (typeof expectedHash !== 'string') return false;
  const computed = await hash(rawValue, algorithm);
  return compare(computed, expectedHash);
}

export const verify = compareHash;