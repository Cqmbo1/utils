export const CONFIG = {
  utilsBase: 'https://cdn.jsdelivr.net/gh/Cqmbo1/utils@main',
  deobfBase: 'https://cdn.jsdelivr.net/gh/Cqmbo1/deobfuscate@main',
  unpackersUrl: 'https://cdn.jsdelivr.net/gh/Cqmbo1/deobfuscate@main/unpackers.min.mjs',
  workerUrl: 'https://cdn.jsdelivr.net/gh/Cqmbo1/deobfuscate@main/unspooler-worker.js',
  workerTimeout: 30000,
};

const configListeners = new Set();

export function onConfigChange(fn) {
  configListeners.add(fn);
  return () => configListeners.delete(fn);
}

export function updateConfig(overrides = {}) {
  const prev = { ...CONFIG };
  Object.assign(CONFIG, overrides);
  for (const fn of configListeners) fn(CONFIG, prev);
  return { ...CONFIG };
}

export function isPlainObject(val) {
  return val !== null && typeof val === 'object' && Object.getPrototypeOf(val) === Object.prototype;
}

export function escapeAttr(val) {
  if (typeof CSS !== 'undefined' && CSS.escape) return CSS.escape(String(val));
  return String(val).replace(/["\\]/g, '\\$&');
}

export function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Strict byte converter (strings -> UTF-8 bytes, buffers/views preserved) */
export function toBytes(input) {
  if (input instanceof Uint8Array) return input;
  if (input instanceof ArrayBuffer) return new Uint8Array(input);
  if (ArrayBuffer.isView(input)) {
    return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  }
  return new TextEncoder().encode(String(input));
}

/** v2.1.0-compatible buffer converter (JSON-serializes plain objects/values) */
export function toBuffer(value) {
  if (typeof value === 'string') return new TextEncoder().encode(value);
  if (value instanceof ArrayBuffer || ArrayBuffer.isView(value)) return value;
  return new TextEncoder().encode(JSON.stringify(value));
}

export function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function bytesToBase64(bytes) {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function base64ToBytes(b64) {
  const binary = atob(String(b64).trim());
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}