import { toBytes, bytesToBase64, base64ToBytes, bytesToHex } from '../internal.js';
import { text } from './text.js';

export const encode = {
  utf8Encode(str) {
    return new TextEncoder().encode(String(str));
  },

  utf8Decode(bytes) {
    return new TextDecoder().decode(toBytes(bytes));
  },

  base64Encode(input) {
    return bytesToBase64(toBytes(input));
  },

  base64Decode(b64, { asBytes = false } = {}) {
    const bytes = base64ToBytes(b64);
    return asBytes ? bytes : new TextDecoder().decode(bytes);
  },

  base64UrlEncode(input) {
    return this.base64Encode(input)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/g, '');
  },

  base64UrlDecode(b64url, { asBytes = false } = {}) {
    let b64 = String(b64url).replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4;
    if (pad) b64 += '='.repeat(4 - pad);
    return this.base64Decode(b64, { asBytes });
  },

  hexEncode(input) {
    return bytesToHex(toBytes(input));
  },

  hexDecode(hex, { asBytes = false } = {}) {
    const clean = String(hex).trim().replace(/^0x/i, '');
    if (clean.length % 2 !== 0 || /[^0-9a-fA-F]/.test(clean)) {
      throw new Error('Invalid hex string');
    }
    const bytes = new Uint8Array(clean.length / 2);
    for (let i = 0; i < clean.length; i += 2) {
      bytes[i / 2] = parseInt(clean.slice(i, i + 2), 16);
    }
    return asBytes ? bytes : new TextDecoder().decode(bytes);
  },

  urlEncode(str, { component = true } = {}) {
    return component ? encodeURIComponent(String(str)) : encodeURI(String(str));
  },

  urlDecode(str, { component = true } = {}) {
    return component ? decodeURIComponent(String(str)) : decodeURI(String(str));
  },

  queryEncode(params = {}) {
    const search = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v === undefined || v === null) continue;
      if (Array.isArray(v)) {
        for (const item of v) {
          if (item !== undefined && item !== null) search.append(k, String(item));
        }
      } else {
        search.set(k, String(v));
      }
    }
    return search.toString();
  },

  queryDecode(queryString) {
    const clean = String(queryString).replace(/^\?/, '');
    const search = new URLSearchParams(clean);
    const out = {};
    for (const [k, v] of search.entries()) {
      if (k in out) {
        out[k] = Array.isArray(out[k]) ? [...out[k], v] : [out[k], v];
      } else {
        out[k] = v;
      }
    }
    return out;
  },

  htmlEncode(str) {
    return text.escapeHtml(str);
  },

  htmlDecode(str) {
    return text.unescapeHtml(str);
  },

  /** Decode a JWT's header and payload without verifying its signature */
  jwtDecode(token) {
    const parts = String(token).trim().split('.');
    if (parts.length < 2 || parts.length > 3) {
      throw new Error('Invalid JWT format');
    }
    const header = JSON.parse(this.base64UrlDecode(parts[0]));
    const payload = JSON.parse(this.base64UrlDecode(parts[1]));
    return {
      header,
      payload,
      signature: parts[2] ?? '',
    };
  },

  jsonSafeParse(str, fallback = null) {
    try {
      return JSON.parse(String(str));
    } catch {
      return fallback;
    }
  },

  jsonSafeStringify(value, { space = 0, fallback = '' } = {}) {
    const seen = new WeakSet();
    try {
      return JSON.stringify(
        value,
        (_, val) => {
          if (typeof val === 'bigint') return val.toString();
          if (val !== null && typeof val === 'object') {
            if (seen.has(val)) return '[Circular]';
            seen.add(val);
          }
          return val;
        },
        space
      );
    } catch {
      return fallback;
    }
  },
};