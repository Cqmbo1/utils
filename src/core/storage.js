const ENVELOPE_TAG = '__cqmbo_storage_v1__';

function createMemoryStorage() {
  const map = new Map();
  return {
    get length() { return map.size; },
    key: (i) => Array.from(map.keys())[i] ?? null,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(String(k), String(v)); },
    removeItem: (k) => { map.delete(String(k)); },
    clear: () => { map.clear(); },
  };
}

function resolveArea(type) {
  try {
    const area = type === 'session' ? globalThis.sessionStorage : globalThis.localStorage;
    if (!area) return createMemoryStorage();
    const probe = '__cqmbo_probe__';
    area.setItem(probe, '1');
    area.removeItem(probe);
    return area;
  } catch {
    return createMemoryStorage();
  }
}

function wrapArea(area, prefix = '') {
  const fullKey = (key) => (prefix ? `${prefix}:${key}` : String(key));

  function readRaw(key) {
    const raw = area.getItem(fullKey(key));
    if (raw === null) return { exists: false, value: undefined };
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed[ENVELOPE_TAG] === true) {
        if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
          area.removeItem(fullKey(key));
          return { exists: false, value: undefined };
        }
        return { exists: true, value: parsed.value };
      }
      return { exists: true, value: parsed };
    } catch {
      return { exists: true, value: raw };
    }
  }

  return {
    get(key, fallback = null) {
      const res = readRaw(key);
      return res.exists ? res.value : fallback;
    },

    set(key, value, { ttl = 0 } = {}) {
      const payload = {
        [ENVELOPE_TAG]: true,
        value,
        expiresAt: ttl > 0 ? Date.now() + ttl : null,
      };
      area.setItem(fullKey(key), JSON.stringify(payload));
      return value;
    },

    has(key) {
      return readRaw(key).exists;
    },

    remove(key) {
      area.removeItem(fullKey(key));
    },

    keys() {
      const out = [];
      const prefixTag = prefix ? `${prefix}:` : '';
      for (let i = 0; i < area.length; i++) {
        const k = area.key(i);
        if (k === null) continue;
        if (!prefixTag) {
          out.push(k);
        } else if (k.startsWith(prefixTag)) {
          out.push(k.slice(prefixTag.length));
        }
      }
      return out;
    },

    entries() {
      const result = {};
      for (const k of this.keys()) {
        const res = readRaw(k);
        if (res.exists) result[k] = res.value;
      }
      return result;
    },

    clear() {
      if (!prefix) {
        area.clear();
        return;
      }
      for (const k of this.keys()) area.removeItem(fullKey(k));
    },

    pruneExpired() {
      let removed = 0;
      for (const k of this.keys()) {
        const raw = area.getItem(fullKey(k));
        if (!raw) continue;
        try {
          const parsed = JSON.parse(raw);
          if (parsed?.[ENVELOPE_TAG] && parsed.expiresAt && Date.now() > parsed.expiresAt) {
            area.removeItem(fullKey(k));
            removed++;
          }
        } catch {
          // Ignore non-JSON entries
        }
      }
      return removed;
    },

    namespace(subPrefix) {
      const next = prefix ? `${prefix}:${subPrefix}` : String(subPrefix);
      return wrapArea(area, next);
    },
  };
}

export const cookies = {
  get(name, fallback = null) {
    if (typeof document === 'undefined') return fallback;
    const target = `${encodeURIComponent(name)}=`;
    for (const part of document.cookie.split(';')) {
      const trimmed = part.trim();
      if (trimmed.startsWith(target)) {
        return decodeURIComponent(trimmed.slice(target.length));
      }
    }
    return fallback;
  },

  getAll() {
    if (typeof document === 'undefined' || !document.cookie) return {};
    const out = {};
    for (const part of document.cookie.split(';')) {
      const idx = part.indexOf('=');
      if (idx === -1) continue;
      const k = decodeURIComponent(part.slice(0, idx).trim());
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      out[k] = v;
    }
    return out;
  },

  set(
    name,
    value,
    {
      days,
      maxAge,
      path = '/',
      domain,
      sameSite = 'Lax',
      secure = typeof location !== 'undefined' && location.protocol === 'https:',
    } = {}
  ) {
    if (typeof document === 'undefined') return;
    const parts = [`${encodeURIComponent(name)}=${encodeURIComponent(String(value))}`];
    if (typeof maxAge === 'number') {
      parts.push(`Max-Age=${Math.floor(maxAge)}`);
    } else if (typeof days === 'number') {
      const expires = new Date(Date.now() + days * 864e5);
      parts.push(`Expires=${expires.toUTCString()}`);
    }
    if (path) parts.push(`Path=${path}`);
    if (domain) parts.push(`Domain=${domain}`);
    if (sameSite) parts.push(`SameSite=${sameSite}`);
    if (secure) parts.push('Secure');
    document.cookie = parts.join('; ');
  },

  remove(name, { path = '/', domain } = {}) {
    this.set(name, '', { maxAge: 0, path, domain });
  },
};

const localStore = wrapArea(resolveArea('local'));
const sessionStore = wrapArea(resolveArea('session'));

export const storage = {
  local: localStore,
  session: sessionStore,
  cookies,

  // Shorthand aliases backed by localStorage
  get: (...args) => localStore.get(...args),
  set: (...args) => localStore.set(...args),
  has: (...args) => localStore.has(...args),
  remove: (...args) => localStore.remove(...args),
  keys: () => localStore.keys(),
  clear: () => localStore.clear(),

  createNamespace(prefix, { type = 'local' } = {}) {
    return (type === 'session' ? sessionStore : localStore).namespace(prefix);
  },

  /** Listen for cross-tab storage changes (returns unsubscribe function) */
  onChange(handler, { key = null, prefix = '' } = {}) {
    if (typeof globalThis.addEventListener !== 'function') return () => {};
    const prefixTag = prefix ? `${prefix}:` : '';

    const listener = (event) => {
      if (key && event.key !== (prefixTag ? `${prefixTag}${key}` : key)) return;
      if (prefixTag && event.key && !event.key.startsWith(prefixTag)) return;

      const unwrap = (raw) => {
        if (raw === null) return null;
        try {
          const parsed = JSON.parse(raw);
          return parsed?.[ENVELOPE_TAG] ? parsed.value : parsed;
        } catch {
          return raw;
        }
      };

      handler({
        key: prefixTag && event.key ? event.key.slice(prefixTag.length) : event.key,
        oldValue: unwrap(event.oldValue),
        newValue: unwrap(event.newValue),
        storageArea: event.storageArea,
        event,
      });
    };

    globalThis.addEventListener('storage', listener);
    return () => globalThis.removeEventListener('storage', listener);
  },
};