import { escapeRegex } from '../internal.js';

export const PATTERNS = Object.freeze({
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  url: /^https?:\/\/(?:www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b[-a-zA-Z0-9()@:%_+.~#?&//=]*$/,
  ipv4: /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/,
  ipv6: /^(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$|^::(?:[0-9a-fA-F]{1,4}:){0,6}[0-9a-fA-F]{1,4}$/,
  uuid: /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
  hex: /^(?:0x)?[0-9a-fA-F]+$/,
  hexColor: /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/,
  slug: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  phone: /^\+?[1-9]\d{6,14}$/,
  semver: /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/,
  isoDate: /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?)?$/,
  htmlTag: /<\/?[a-zA-Z][^>]*>/g,
  whitespace: /\s+/g,
  digits: /^\d+$/,
  alphanumeric: /^[a-zA-Z0-9]+$/,
});

function ensureGlobal(pattern) {
  const re = pattern instanceof RegExp ? pattern : new RegExp(String(pattern), 'g');
  if (re.global) return new RegExp(re.source, re.flags);
  return new RegExp(re.source, `${re.flags}g`);
}

export const regex = {
  PATTERNS,
  escape: escapeRegex,

  test(pattern, value) {
    const re = pattern instanceof RegExp ? pattern : new RegExp(String(pattern));
    if (re.global || re.sticky) re.lastIndex = 0;
    return re.test(String(value));
  },

  isEmail: (val) => PATTERNS.email.test(String(val).trim()),
  isUrl: (val) => PATTERNS.url.test(String(val).trim()),
  isUuid: (val) => PATTERNS.uuid.test(String(val).trim()),
  isHex: (val) => PATTERNS.hex.test(String(val).trim()),
  isHexColor: (val) => PATTERNS.hexColor.test(String(val).trim()),
  isIpv4: (val) => PATTERNS.ipv4.test(String(val).trim()),
  isSemver: (val) => PATTERNS.semver.test(String(val).trim()),
  isSlug: (val) => PATTERNS.slug.test(String(val).trim()),

  extractAll(str, pattern, group = 0) {
    const re = ensureGlobal(pattern);
    const results = [];
    for (const match of String(str).matchAll(re)) {
      results.push(match[group] ?? match[0]);
    }
    return results;
  },

  extractGroups(str, pattern) {
    const re = ensureGlobal(pattern);
    return Array.from(String(str).matchAll(re), (m) => ({
      match: m[0],
      index: m.index,
      captures: m.slice(1),
      groups: m.groups ? { ...m.groups } : {},
    }));
  },

  replaceAll(str, pattern, replacement) {
    const re = ensureGlobal(pattern);
    return String(str).replace(re, replacement);
  },

  /** Compile a pattern with named/ordered flags safely */
  createMatcher(pattern, flags = '') {
    const re = pattern instanceof RegExp ? new RegExp(pattern.source, flags || pattern.flags) : new RegExp(pattern, flags);
    return {
      regex: re,
      test: (s) => {
        if (re.global || re.sticky) re.lastIndex = 0;
        return re.test(String(s));
      },
      exec: (s) => {
        if (re.global || re.sticky) re.lastIndex = 0;
        return re.exec(String(s));
      },
      all: (s, group = 0) => regex.extractAll(s, re, group),
    };
  },
};