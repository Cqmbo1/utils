import { hash, digest, sha256, sha512, hmac } from './sha256.js';
import { compare, compareHash, verify } from './compare.js';

export { hash, digest, sha256, sha512, hmac, compare, compareHash, verify };
export const hashing = { hash, digest, sha256, sha512, hmac, compare, compareHash, verify };