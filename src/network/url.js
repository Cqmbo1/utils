const FALLBACK_BASE = 'http://localhost';

function defaultBase() {
  return typeof globalThis.location?.href === 'string'
    ? globalThis.location.href
    : FALLBACK_BASE;
}

function isAbsoluteUrl(input) {
  return /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(String(input));
}

function toUrlObject(input, base = defaultBase()) {
  if (input instanceof URL) return new URL(input.href);
  return new URL(String(input), base);
}

function formatResult(urlObj, wasRelative) {
  return wasRelative
    ? `${urlObj.pathname}${urlObj.search}${urlObj.hash}`
    : urlObj.toString();
}

export const url = {
  isValid(input, base) {
    try {
      new URL(String(input), base);
      return true;
    } catch {
      return false;
    }
  },

  parse(input, base) {
    const u = toUrlObject(input, base);
    return {
      href: u.href,
      origin: u.origin,
      protocol: u.protocol,
      host: u.host,
      hostname: u.hostname,
      port: u.port,
      pathname: u.pathname,
      search: u.search,
      hash: u.hash,
      params: this.getParams(u),
    };
  },

  getParams(input = defaultBase()) {
    const u = toUrlObject(input);
    const out = {};
    for (const [k, v] of u.searchParams.entries()) {
      if (k in out) {
        out[k] = Array.isArray(out[k]) ? [...out[k], v] : [out[k], v];
      } else {
        out[k] = v;
      }
    }
    return out;
  },

  getParam(input, key, fallback = null) {
    const u = toUrlObject(input);
    return u.searchParams.has(key) ? u.searchParams.get(key) : fallback;
  },

  setParams(input, params = {}, { merge = true } = {}) {
    const wasRelative = !(input instanceof URL) && !isAbsoluteUrl(input);
    const u = toUrlObject(input);
    if (!merge) u.search = '';

    for (const [key, val] of Object.entries(params)) {
      u.searchParams.delete(key);
      if (val === undefined || val === null) continue;
      if (Array.isArray(val)) {
        for (const item of val) {
          if (item !== undefined && item !== null) {
            u.searchParams.append(key, String(item));
          }
        }
      } else {
        u.searchParams.set(key, String(val));
      }
    }
    return formatResult(u, wasRelative);
  },

  removeParams(input, keys = []) {
    const wasRelative = !(input instanceof URL) && !isAbsoluteUrl(input);
    const u = toUrlObject(input);
    const list = Array.isArray(keys) ? keys : [keys];
    for (const key of list) u.searchParams.delete(key);
    return formatResult(u, wasRelative);
  },

  build(base, params = {}, hash = '') {
    const withParams = this.setParams(base, params, { merge: true });
    if (!hash) return withParams;
    const cleanHash = String(hash).startsWith('#') ? String(hash) : `#${hash}`;
    return `${withParams.split('#')[0]}${cleanHash}`;
  },

  join(...parts) {
    const filtered = parts
      .filter((p) => p !== null && p !== undefined && String(p) !== '')
      .map(String);
    if (filtered.length === 0) return '';

    return filtered.reduce((acc, part, idx) => {
      if (idx === 0) return part.replace(/\/+$/, '');
      const cleanPart = part.replace(/^\/+/, '').replace(/\/+$/, '');
      return cleanPart ? `${acc}/${cleanPart}` : acc;
    }, '');
  },

  isSameOrigin(urlA, urlB = defaultBase()) {
    try {
      return toUrlObject(urlA).origin === toUrlObject(urlB).origin;
    } catch {
      return false;
    }
  },

  stripQueryAndHash(input) {
    const wasRelative = !(input instanceof URL) && !isAbsoluteUrl(input);
    const u = toUrlObject(input);
    u.search = '';
    u.hash = '';
    return formatResult(u, wasRelative);
  },
};