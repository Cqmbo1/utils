import { isPlainObject } from '../internal.js';
import { crypto } from './crypto.js';

export const collection = {
  unique(arr, keyFn) {
    if (!keyFn) return Array.from(new Set(arr));
    const seen = new Set();
    return arr.filter((item) => {
      const k = keyFn(item);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  },

  groupBy(arr, keyOrFn) {
    const getKey = typeof keyOrFn === 'function' ? keyOrFn : (item) => item?.[keyOrFn];
    return arr.reduce((acc, item) => {
      const k = getKey(item);
      (acc[k] ??= []).push(item);
      return acc;
    }, {});
  },

  chunk(arr, size) {
    if (size <= 0) throw new Error('Chunk size must be positive');
    const out = [];
    for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
    return out;
  },

  shuffle(arr, { secure = false } = {}) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = crypto.randomNumber(0, i, { integer: true, secure });
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  },

  intersection(a, b) {
    const setB = new Set(b);
    return a.filter((x) => setB.has(x));
  },

  difference(a, b) {
    const setB = new Set(b);
    return a.filter((x) => !setB.has(x));
  },

  deepClone(value) {
    if (typeof structuredClone === 'function') return structuredClone(value);
    return JSON.parse(JSON.stringify(value));
  },

  deepMerge(target, ...sources) {
    const out = { ...target };
    for (const src of sources) {
      if (!isPlainObject(src)) continue;
      for (const [key, val] of Object.entries(src)) {
        if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
        out[key] =
          isPlainObject(val) && isPlainObject(out[key])
            ? this.deepMerge(out[key], val)
            : Array.isArray(val)
              ? [...val]
              : val;
      }
    }
    return out;
  },

  deepEqual(a, b) {
    if (Object.is(a, b)) return true;
    if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
    if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
    if (a instanceof RegExp && b instanceof RegExp) return a.toString() === b.toString();
    if (Array.isArray(a) !== Array.isArray(b)) return false;

    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;
    return keysA.every((k) => Object.prototype.hasOwnProperty.call(b, k) && this.deepEqual(a[k], b[k]));
  },

  getPath(obj, path, fallback = undefined) {
    const keys = Array.isArray(path) ? path : String(path).split('.');
    let curr = obj;
    for (const k of keys) {
      if (curr == null || !(k in Object(curr))) return fallback;
      curr = curr[k];
    }
    return curr === undefined ? fallback : curr;
  },

  setPath(obj, path, value) {
    const keys = Array.isArray(path) ? path : String(path).split('.');
    let curr = obj;
    for (let i = 0; i < keys.length - 1; i++) {
      const k = keys[i];
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') return obj;
      if (curr[k] == null || typeof curr[k] !== 'object') curr[k] = {};
      curr = curr[k];
    }
    const last = keys[keys.length - 1];
    if (last !== '__proto__' && last !== 'constructor' && last !== 'prototype') {
      curr[last] = value;
    }
    return obj;
  },

  pick(obj, keys) {
    return keys.reduce((acc, k) => {
      if (k in obj) acc[k] = obj[k];
      return acc;
    }, {});
  },

  omit(obj, keys) {
    const drop = new Set(keys);
    return Object.fromEntries(Object.entries(obj).filter(([k]) => !drop.has(k)));
  },
};