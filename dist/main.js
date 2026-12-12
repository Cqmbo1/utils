(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.Utils = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
var __UtilsBundle = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/index.js
  var index_exports = {};
  __export(index_exports, {
    CONFIG: () => CONFIG,
    EventEmitter: () => EventEmitter,
    FetchBuilder: () => FetchBuilder,
    HTTP_STATUS: () => HTTP_STATUS,
    HTTP_STATUS_TEXT: () => HTTP_STATUS_TEXT,
    HttpError: () => HttpError,
    PATTERNS: () => PATTERNS,
    Utils: () => Utils,
    asyncUtils: () => asyncUtils,
    beautify: () => beautify,
    collection: () => collection,
    compare: () => compare,
    compareHash: () => compareHash,
    configure: () => configure,
    connectWorker: () => connectWorker,
    cookies: () => cookies,
    core: () => core,
    createEventBus: () => createEventBus,
    createHttpClient: () => createHttpClient,
    createMockResponse: () => createMockResponse,
    createNetworkInterceptor: () => createNetworkInterceptor,
    crypto: () => crypto,
    default: () => index_default,
    deleteDB: () => deleteDB,
    deobfuscate: () => deobfuscate,
    deobfuscation: () => deobfuscation2,
    digest: () => digest,
    dom: () => dom,
    encode: () => encode,
    events: () => events,
    fetchBuilder: () => fetchBuilder,
    fetchJson: () => fetchJson,
    files: () => files,
    fullUrlEncode: () => fullUrlEncode,
    hash: () => hash,
    hashing: () => hashing,
    hmac: () => hmac,
    httpStatus: () => httpStatus,
    idb: () => idb,
    iframe: () => iframe,
    input: () => input,
    libs: () => libs,
    logic: () => logic,
    math: () => math,
    minify: () => minify,
    nav: () => nav,
    network: () => network,
    obfuscateBase64: () => obfuscateBase64,
    obfuscatePro: () => obfuscatePro,
    obfuscateUrl: () => obfuscateUrl,
    obfuscation: () => obfuscation2,
    onConfigChange: () => onConfigChange,
    openDB: () => openDB,
    regex: () => regex,
    request: () => request,
    sha256: () => sha256,
    sha512: () => sha512,
    storage: () => storage,
    terminateWorker: () => disposeDefaultWorker,
    text: () => text,
    time: () => time,
    updateConfig: () => updateConfig,
    url: () => url,
    verify: () => verify
  });

  // src/internal.js
  var CONFIG = {
    utilsBase: "https://cdn.jsdelivr.net/gh/Cqmbo1/utils@main",
    deobfBase: "https://cdn.jsdelivr.net/gh/Cqmbo1/deobfuscate@main",
    unpackersUrl: "https://cdn.jsdelivr.net/gh/Cqmbo1/deobfuscate@main/unpackers.min.mjs",
    workerUrl: "https://cdn.jsdelivr.net/gh/Cqmbo1/deobfuscate@main/unspooler-worker.js",
    workerTimeout: 3e4
  };
  var configListeners = /* @__PURE__ */ new Set();
  function onConfigChange(fn) {
    configListeners.add(fn);
    return () => configListeners.delete(fn);
  }
  function updateConfig(overrides = {}) {
    const prev = { ...CONFIG };
    Object.assign(CONFIG, overrides);
    for (const fn of configListeners) fn(CONFIG, prev);
    return { ...CONFIG };
  }
  function isPlainObject(val) {
    return val !== null && typeof val === "object" && Object.getPrototypeOf(val) === Object.prototype;
  }
  function escapeAttr(val) {
    if (typeof CSS !== "undefined" && CSS.escape) return CSS.escape(String(val));
    return String(val).replace(/["\\]/g, "\\$&");
  }
  function escapeRegex(str) {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  function toBytes(input2) {
    if (input2 instanceof Uint8Array) return input2;
    if (input2 instanceof ArrayBuffer) return new Uint8Array(input2);
    if (ArrayBuffer.isView(input2)) {
      return new Uint8Array(input2.buffer, input2.byteOffset, input2.byteLength);
    }
    return new TextEncoder().encode(String(input2));
  }
  function toBuffer(value) {
    if (typeof value === "string") return new TextEncoder().encode(value);
    if (value instanceof ArrayBuffer || ArrayBuffer.isView(value)) return value;
    return new TextEncoder().encode(JSON.stringify(value));
  }
  function bytesToHex(bytes) {
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  function bytesToBase64(bytes) {
    let binary = "";
    const chunkSize = 32768;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }
  function base64ToBytes(b64) {
    const binary = atob(String(b64).trim());
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  // src/hashing/sha256.js
  function requireSubtle() {
    if (!globalThis.crypto?.subtle) {
      throw new Error("Web Crypto API (crypto.subtle) requires HTTPS or localhost.");
    }
    return globalThis.crypto.subtle;
  }
  async function hash(value, algorithm = "SHA-256") {
    const hashBuffer = await requireSubtle().digest(algorithm, toBuffer(value));
    return bytesToHex(new Uint8Array(hashBuffer));
  }
  var digest = hash;
  var sha256 = (value) => hash(value, "SHA-256");
  var sha512 = (value) => hash(value, "SHA-512");
  async function hmac(value, secret, algorithm = "SHA-256") {
    const subtle = requireSubtle();
    const key = await subtle.importKey(
      "raw",
      toBuffer(secret),
      { name: "HMAC", hash: algorithm },
      false,
      ["sign"]
    );
    const sig = await subtle.sign("HMAC", key, toBuffer(value));
    return bytesToHex(new Uint8Array(sig));
  }

  // src/hashing/compare.js
  function compare(hashA, hashB, { ignoreCase = true } = {}) {
    if (typeof hashA !== "string" || typeof hashB !== "string") return false;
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
  async function compareHash(rawValue, expectedHash, algorithm = "SHA-256") {
    if (typeof expectedHash !== "string") return false;
    const computed = await hash(rawValue, algorithm);
    return compare(computed, expectedHash);
  }
  var verify = compareHash;

  // src/hashing/index.js
  var hashing = { hash, digest, sha256, sha512, hmac, compare, compareHash, verify };

  // src/core/crypto.js
  async function deriveAesKey(password, salt, iterations = 15e4) {
    const baseKey = await globalThis.crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(password),
      "PBKDF2",
      false,
      ["deriveKey"]
    );
    return globalThis.crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
      baseKey,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }
  var crypto = {
    hash,
    digest,
    sha256,
    sha512,
    hmac,
    compare,
    compareHash,
    verify,
    /** Encrypt a string or JSON-serializable value with AES-256-GCM */
    async encrypt(value, password, iterations = 15e4) {
      const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
      const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
      const key = await deriveAesKey(password, salt, iterations);
      const plaintext = typeof value === "string" ? value : JSON.stringify(value);
      const ciphertext = await globalThis.crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        key,
        new TextEncoder().encode(plaintext)
      );
      return `v1.${iterations}.${bytesToBase64(salt)}.${bytesToBase64(iv)}.${bytesToBase64(new Uint8Array(ciphertext))}`;
    },
    /** Decrypt a payload produced by `crypto.encrypt` */
    async decrypt(payload, password, { parseJson = false } = {}) {
      const parts = String(payload).split(".");
      if (parts.length !== 5 || parts[0] !== "v1") {
        throw new Error("Invalid encrypted payload format");
      }
      const iterations = Number(parts[1]);
      const salt = base64ToBytes(parts[2]);
      const iv = base64ToBytes(parts[3]);
      const data = base64ToBytes(parts[4]);
      const key = await deriveAesKey(password, salt, iterations);
      const decrypted = await globalThis.crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
      const text2 = new TextDecoder().decode(decrypted);
      return parseJson ? JSON.parse(text2) : text2;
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
        return integer ? Math.floor(Math.random() * (max - min + 1)) + min : Math.random() * (max - min) + min;
      }
      const buf = new Uint32Array(1);
      if (!integer) {
        globalThis.crypto.getRandomValues(buf);
        return buf[0] / 4294967296 * (max - min) + min;
      }
      const range = max - min + 1;
      const maxUnbiased = Math.floor(4294967296 / range) * range;
      let rand;
      do {
        globalThis.crypto.getRandomValues(buf);
        rand = buf[0];
      } while (rand >= maxUnbiased);
      return min + rand % range;
    },
    randomId(bytes = 16) {
      return bytesToHex(this.randomBytes(bytes));
    },
    uuid() {
      if (typeof globalThis.crypto?.randomUUID === "function") return globalThis.crypto.randomUUID();
      const b = this.randomBytes(16);
      b[6] = b[6] & 15 | 64;
      b[8] = b[8] & 63 | 128;
      const hex = bytesToHex(b);
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
  };

  // src/core/async.js
  function sleep(ms = 0, signal = null) {
    return new Promise((resolve, reject) => {
      if (signal?.aborted) {
        reject(signal.reason ?? new DOMException("Aborted", "AbortError"));
        return;
      }
      const onAbort = () => {
        clearTimeout(timer);
        reject(signal.reason ?? new DOMException("Aborted", "AbortError"));
      };
      const timer = setTimeout(() => {
        signal?.removeEventListener("abort", onAbort);
        resolve();
      }, Math.max(0, Number(ms) || 0));
      signal?.addEventListener("abort", onAbort, { once: true });
    });
  }
  function debounce(fn, wait = 200, { leading = false, trailing = true } = {}) {
    let timer = null;
    let lastArgs = null;
    let lastThis = null;
    function invoke() {
      const args = lastArgs;
      const ctx = lastThis;
      lastArgs = null;
      lastThis = null;
      return fn.apply(ctx, args);
    }
    function debounced(...args) {
      lastArgs = args;
      lastThis = this;
      const callNow = leading && !timer;
      clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        if (trailing && lastArgs) invoke();
      }, wait);
      if (callNow) return invoke();
    }
    debounced.cancel = () => {
      clearTimeout(timer);
      timer = null;
      lastArgs = null;
      lastThis = null;
    };
    debounced.flush = () => {
      if (!timer) return;
      clearTimeout(timer);
      timer = null;
      if (lastArgs) return invoke();
    };
    return debounced;
  }
  function throttle(fn, wait = 200, { leading = true, trailing = true } = {}) {
    let lastTime = 0;
    let timer = null;
    let lastArgs = null;
    let lastThis = null;
    function invoke(now) {
      lastTime = now;
      const args = lastArgs;
      const ctx = lastThis;
      lastArgs = null;
      lastThis = null;
      return fn.apply(ctx, args);
    }
    function throttled(...args) {
      const now = Date.now();
      if (!lastTime && !leading) lastTime = now;
      const remaining = wait - (now - lastTime);
      lastArgs = args;
      lastThis = this;
      if (remaining <= 0 || remaining > wait) {
        if (timer) {
          clearTimeout(timer);
          timer = null;
        }
        return invoke(now);
      }
      if (!timer && trailing) {
        timer = setTimeout(() => {
          timer = null;
          if (lastArgs) invoke(leading ? Date.now() : 0);
        }, remaining);
      }
    }
    throttled.cancel = () => {
      clearTimeout(timer);
      timer = null;
      lastTime = 0;
      lastArgs = null;
      lastThis = null;
    };
    return throttled;
  }
  function withTimeout(promiseOrFn, ms = 5e3, message = `Operation timed out after ${ms}ms`) {
    const promise = typeof promiseOrFn === "function" ? Promise.resolve().then(promiseOrFn) : Promise.resolve(promiseOrFn);
    if (ms <= 0 || !Number.isFinite(ms)) return promise;
    let timer = null;
    const timeoutPromise = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(message)), ms);
    });
    return Promise.race([promise, timeoutPromise]).finally(() => {
      clearTimeout(timer);
    });
  }
  async function retry(fn, {
    attempts = 3,
    delay = 200,
    backoff = 2,
    maxDelay = 3e4,
    jitter = false,
    shouldRetry = null,
    onRetry = null
  } = {}) {
    const maxAttempts = Math.max(1, Number(attempts) || 1);
    let lastError;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await fn(attempt);
      } catch (err) {
        lastError = err;
        if (attempt >= maxAttempts) break;
        if (typeof shouldRetry === "function" && !shouldRetry(err, attempt)) break;
        let waitMs = Math.min(maxDelay, delay * Math.pow(backoff, attempt - 1));
        if (jitter) waitMs = Math.round(waitMs * (0.5 + Math.random() * 0.5));
        if (typeof onRetry === "function") await onRetry(err, attempt, waitMs);
        if (waitMs > 0) await sleep(waitMs);
      }
    }
    throw lastError;
  }
  async function pool(itemsOrTasks, workerOrConcurrency = 4, maybeConcurrency = 4) {
    const hasWorker = typeof workerOrConcurrency === "function";
    const list = Array.from(itemsOrTasks || []);
    const worker = hasWorker ? workerOrConcurrency : (task) => task();
    const concurrency = Math.max(1, Number(hasWorker ? maybeConcurrency : workerOrConcurrency) || 1);
    const results = new Array(list.length);
    let nextIndex = 0;
    async function runWorker() {
      while (nextIndex < list.length) {
        const idx = nextIndex++;
        results[idx] = await worker(list[idx], idx);
      }
    }
    const count = Math.min(concurrency, list.length);
    await Promise.all(Array.from({ length: count }, runWorker));
    return results;
  }
  var asyncUtils = {
    sleep,
    debounce,
    throttle,
    withTimeout,
    retry,
    pool
  };

  // src/core/collection.js
  var collection = {
    unique(arr, keyFn) {
      if (!keyFn) return Array.from(new Set(arr));
      const seen = /* @__PURE__ */ new Set();
      return arr.filter((item) => {
        const k = keyFn(item);
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });
    },
    groupBy(arr, keyOrFn) {
      const getKey = typeof keyOrFn === "function" ? keyOrFn : (item) => item?.[keyOrFn];
      return arr.reduce((acc, item) => {
        const k = getKey(item);
        (acc[k] ?? (acc[k] = [])).push(item);
        return acc;
      }, {});
    },
    chunk(arr, size) {
      if (size <= 0) throw new Error("Chunk size must be positive");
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
      if (typeof structuredClone === "function") return structuredClone(value);
      return JSON.parse(JSON.stringify(value));
    },
    deepMerge(target, ...sources) {
      const out = { ...target };
      for (const src of sources) {
        if (!isPlainObject(src)) continue;
        for (const [key, val] of Object.entries(src)) {
          if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
          out[key] = isPlainObject(val) && isPlainObject(out[key]) ? this.deepMerge(out[key], val) : Array.isArray(val) ? [...val] : val;
        }
      }
      return out;
    },
    deepEqual(a, b) {
      if (Object.is(a, b)) return true;
      if (a === null || b === null || typeof a !== "object" || typeof b !== "object") return false;
      if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
      if (a instanceof RegExp && b instanceof RegExp) return a.toString() === b.toString();
      if (Array.isArray(a) !== Array.isArray(b)) return false;
      const keysA = Object.keys(a);
      const keysB = Object.keys(b);
      if (keysA.length !== keysB.length) return false;
      return keysA.every((k) => Object.prototype.hasOwnProperty.call(b, k) && this.deepEqual(a[k], b[k]));
    },
    getPath(obj, path, fallback = void 0) {
      const keys = Array.isArray(path) ? path : String(path).split(".");
      let curr = obj;
      for (const k of keys) {
        if (curr == null || !(k in Object(curr))) return fallback;
        curr = curr[k];
      }
      return curr === void 0 ? fallback : curr;
    },
    setPath(obj, path, value) {
      const keys = Array.isArray(path) ? path : String(path).split(".");
      let curr = obj;
      for (let i = 0; i < keys.length - 1; i++) {
        const k = keys[i];
        if (k === "__proto__" || k === "constructor" || k === "prototype") return obj;
        if (curr[k] == null || typeof curr[k] !== "object") curr[k] = {};
        curr = curr[k];
      }
      const last = keys[keys.length - 1];
      if (last !== "__proto__" && last !== "constructor" && last !== "prototype") {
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
    }
  };

  // src/core/logic.js
  var logic = {
    and: (...preds) => (...args) => preds.every((p) => p(...args)),
    or: (...preds) => (...args) => preds.some((p) => p(...args)),
    not: (pred) => (...args) => !pred(...args),
    xor: (a, b) => (...args) => Boolean(a(...args)) !== Boolean(b(...args)),
    pipe: (...fns) => (init) => fns.reduce((acc, fn) => fn(acc), init),
    compose: (...fns) => (init) => fns.reduceRight((acc, fn) => fn(acc), init),
    match(value, cases, fallback = void 0) {
      for (const [matcher, outcome] of cases) {
        const matched = typeof matcher === "function" ? matcher(value) : matcher instanceof RegExp ? typeof value === "string" && matcher.test(value) : Object.is(value, matcher);
        if (matched) return typeof outcome === "function" ? outcome(value) : outcome;
      }
      return typeof fallback === "function" ? fallback(value) : fallback;
    },
    evaluateRule(context, rule) {
      if (typeof rule === "function") return Boolean(rule(context));
      if (rule.all) return rule.all.every((r) => this.evaluateRule(context, r));
      if (rule.any) return rule.any.some((r) => this.evaluateRule(context, r));
      if (rule.none) return !rule.none.some((r) => this.evaluateRule(context, r));
      const actual = collection.getPath(context, rule.path);
      const expected = rule.value;
      const ops = {
        "===": (a, b) => a === b,
        "!==": (a, b) => a !== b,
        ">": (a, b) => a > b,
        ">=": (a, b) => a >= b,
        "<": (a, b) => a < b,
        "<=": (a, b) => a <= b,
        in: (a, b) => Array.isArray(b) && b.includes(a),
        includes: (a, b) => (Array.isArray(a) || typeof a === "string") && a.includes(b),
        matches: (a, b) => (b instanceof RegExp ? b : new RegExp(b)).test(String(a)),
        exists: (a) => a !== void 0 && a !== null
      };
      if (!ops[rule.op]) throw new Error(`Unsupported rule operator: "${rule.op}"`);
      return ops[rule.op](actual, expected);
    },
    runRuleEngine(context, rules) {
      const results = [];
      for (const rule of rules) {
        if (this.evaluateRule(context, rule.when)) {
          const output = typeof rule.then === "function" ? rule.then(context) : rule.then;
          results.push({ name: rule.name, output });
          if (rule.stopOnMatch) break;
        }
      }
      return results;
    }
  };

  // src/core/files.js
  function escapeCsvCell(value, delimiter) {
    const str = value === null || value === void 0 ? "" : String(value);
    if (str.includes('"') || str.includes("\n") || str.includes("\r") || str.includes(delimiter)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }
  var files = {
    /** Trigger a browser file download from a Blob, TypedArray, string, or JSON object */
    download(data, filename = "download.txt", mimeType) {
      let blob;
      if (data instanceof Blob) {
        blob = data;
      } else if (data instanceof ArrayBuffer || ArrayBuffer.isView(data)) {
        blob = new Blob([data], { type: mimeType || "application/octet-stream" });
      } else if (isPlainObject(data) || Array.isArray(data)) {
        blob = new Blob([JSON.stringify(data, null, 2)], {
          type: mimeType || "application/json;charset=utf-8"
        });
      } else {
        blob = new Blob([String(data)], { type: mimeType || "text/plain;charset=utf-8" });
      }
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = filename;
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1e3);
    },
    downloadJson(data, filename = "data.json", space = 2) {
      const content = JSON.stringify(data, null, space);
      this.download(content, filename, "application/json;charset=utf-8");
    },
    downloadCsv(rows, filename = "data.csv", options = {}) {
      const csv = this.toCsv(rows, options);
      this.download(csv, filename, "text/csv;charset=utf-8");
    },
    readAsText(blob, encoding = "utf-8") {
      if (typeof blob?.text === "function" && encoding.toLowerCase() === "utf-8") {
        return blob.text();
      }
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsText(blob, encoding);
      });
    },
    readAsArrayBuffer(blob) {
      if (typeof blob?.arrayBuffer === "function") return blob.arrayBuffer();
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsArrayBuffer(blob);
      });
    },
    readAsDataURL(blob) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
      });
    },
    async readJson(blob) {
      return JSON.parse(await this.readAsText(blob));
    },
    async blobToBase64(blob) {
      const buffer = await this.readAsArrayBuffer(blob);
      return bytesToBase64(new Uint8Array(buffer));
    },
    base64ToBlob(base64, mimeType = "application/octet-stream") {
      const clean = String(base64).includes(",") ? String(base64).split(",")[1] : base64;
      return new Blob([base64ToBytes(clean)], { type: mimeType });
    },
    dataUrlToBlob(dataUrl) {
      const [header, payload] = String(dataUrl).split(",");
      const mimeMatch = header.match(/data:([^;]+)/i);
      const mimeType = mimeMatch ? mimeMatch[1] : "application/octet-stream";
      if (/;base64$/i.test(header)) return this.base64ToBlob(payload, mimeType);
      return new Blob([decodeURIComponent(payload || "")], { type: mimeType });
    },
    /** Open a native file picker and resolve with selected File[] */
    pickFiles({ accept = "*/*", multiple = false } = {}) {
      return new Promise((resolve) => {
        const input2 = document.createElement("input");
        input2.type = "file";
        input2.accept = accept;
        input2.multiple = multiple;
        input2.style.display = "none";
        let settled = false;
        const finish = (list) => {
          if (settled) return;
          settled = true;
          input2.remove();
          resolve(list);
        };
        input2.addEventListener("change", () => finish(Array.from(input2.files || [])));
        input2.addEventListener("cancel", () => finish([]));
        document.body.appendChild(input2);
        input2.click();
      });
    },
    /** RFC-4180 quote-aware CSV parser */
    parseCsv(text2, { delimiter = ",", headers = true } = {}) {
      const rows = [];
      let row = [];
      let field = "";
      let inQuotes = false;
      const str = String(text2).replace(/^\uFEFF/, "");
      for (let i = 0; i < str.length; i++) {
        const ch = str[i];
        const next = str[i + 1];
        if (inQuotes) {
          if (ch === '"' && next === '"') {
            field += '"';
            i++;
          } else if (ch === '"') {
            inQuotes = false;
          } else {
            field += ch;
          }
        } else if (ch === '"') {
          inQuotes = true;
        } else if (ch === delimiter) {
          row.push(field);
          field = "";
        } else if (ch === "\r" || ch === "\n") {
          if (ch === "\r" && next === "\n") i++;
          row.push(field);
          rows.push(row);
          row = [];
          field = "";
        } else {
          field += ch;
        }
      }
      if (field.length > 0 || row.length > 0) {
        row.push(field);
        rows.push(row);
      }
      if (!headers || rows.length === 0) return rows;
      const [headerRow, ...dataRows] = rows;
      return dataRows.filter((r) => r.some((cell) => cell !== "")).map((r) => Object.fromEntries(headerRow.map((h, idx) => [h.trim(), r[idx] ?? ""])));
    },
    /** Serialize an array of objects or 2D array into CSV */
    toCsv(rows, { delimiter = ",", headers } = {}) {
      if (!Array.isArray(rows) || rows.length === 0) return "";
      if (Array.isArray(rows[0])) {
        const lines = headers ? [headers, ...rows] : rows;
        return lines.map((r) => r.map((cell) => escapeCsvCell(cell, delimiter)).join(delimiter)).join("\n");
      }
      const cols = headers || Array.from(
        rows.reduce((set, obj) => {
          for (const k of Object.keys(obj || {})) set.add(k);
          return set;
        }, /* @__PURE__ */ new Set())
      );
      const headerLine = cols.map((c) => escapeCsvCell(c, delimiter)).join(delimiter);
      const bodyLines = rows.map(
        (obj) => cols.map((c) => escapeCsvCell(obj?.[c], delimiter)).join(delimiter)
      );
      return [headerLine, ...bodyLines].join("\n");
    },
    formatBytes(bytes, decimals = 2) {
      const n = Number(bytes);
      if (!Number.isFinite(n) || n === 0) return "0 B";
      const sign = n < 0 ? "-" : "";
      const abs = Math.abs(n);
      const k = 1024;
      const units = ["B", "KB", "MB", "GB", "TB", "PB"];
      const i = Math.min(Math.floor(Math.log(abs) / Math.log(k)), units.length - 1);
      const val = abs / Math.pow(k, i);
      return `${sign}${Number(val.toFixed(Math.max(0, decimals)))} ${units[i]}`;
    },
    getExtension(filename = "") {
      const base = String(filename).split(/[\\/]/).pop() || "";
      const idx = base.lastIndexOf(".");
      return idx > 0 ? base.slice(idx + 1).toLowerCase() : "";
    },
    stripExtension(filename = "") {
      const str = String(filename);
      const slashIdx = Math.max(str.lastIndexOf("/"), str.lastIndexOf("\\"));
      const dotIdx = str.lastIndexOf(".");
      return dotIdx > slashIdx + 1 ? str.slice(0, dotIdx) : str;
    },
    sanitizeFilename(name = "", replacement = "_") {
      return String(name).replace(/[<>:"/\\|?*\x00-\x1F]/g, replacement).replace(/\s+/g, " ").trim();
    }
  };

  // src/core/storage.js
  var ENVELOPE_TAG = "__cqmbo_storage_v1__";
  function createMemoryStorage() {
    const map = /* @__PURE__ */ new Map();
    return {
      get length() {
        return map.size;
      },
      key: (i) => Array.from(map.keys())[i] ?? null,
      getItem: (k) => map.has(k) ? map.get(k) : null,
      setItem: (k, v) => {
        map.set(String(k), String(v));
      },
      removeItem: (k) => {
        map.delete(String(k));
      },
      clear: () => {
        map.clear();
      }
    };
  }
  function resolveArea(type) {
    try {
      const area = type === "session" ? globalThis.sessionStorage : globalThis.localStorage;
      if (!area) return createMemoryStorage();
      const probe = "__cqmbo_probe__";
      area.setItem(probe, "1");
      area.removeItem(probe);
      return area;
    } catch {
      return createMemoryStorage();
    }
  }
  function wrapArea(area, prefix = "") {
    const fullKey = (key) => prefix ? `${prefix}:${key}` : String(key);
    function readRaw(key) {
      const raw = area.getItem(fullKey(key));
      if (raw === null) return { exists: false, value: void 0 };
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && parsed[ENVELOPE_TAG] === true) {
          if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
            area.removeItem(fullKey(key));
            return { exists: false, value: void 0 };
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
          expiresAt: ttl > 0 ? Date.now() + ttl : null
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
        const prefixTag = prefix ? `${prefix}:` : "";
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
          }
        }
        return removed;
      },
      namespace(subPrefix) {
        const next = prefix ? `${prefix}:${subPrefix}` : String(subPrefix);
        return wrapArea(area, next);
      }
    };
  }
  var cookies = {
    get(name, fallback = null) {
      if (typeof document === "undefined") return fallback;
      const target = `${encodeURIComponent(name)}=`;
      for (const part of document.cookie.split(";")) {
        const trimmed = part.trim();
        if (trimmed.startsWith(target)) {
          return decodeURIComponent(trimmed.slice(target.length));
        }
      }
      return fallback;
    },
    getAll() {
      if (typeof document === "undefined" || !document.cookie) return {};
      const out = {};
      for (const part of document.cookie.split(";")) {
        const idx = part.indexOf("=");
        if (idx === -1) continue;
        const k = decodeURIComponent(part.slice(0, idx).trim());
        const v = decodeURIComponent(part.slice(idx + 1).trim());
        out[k] = v;
      }
      return out;
    },
    set(name, value, {
      days,
      maxAge,
      path = "/",
      domain,
      sameSite = "Lax",
      secure = typeof location !== "undefined" && location.protocol === "https:"
    } = {}) {
      if (typeof document === "undefined") return;
      const parts = [`${encodeURIComponent(name)}=${encodeURIComponent(String(value))}`];
      if (typeof maxAge === "number") {
        parts.push(`Max-Age=${Math.floor(maxAge)}`);
      } else if (typeof days === "number") {
        const expires = new Date(Date.now() + days * 864e5);
        parts.push(`Expires=${expires.toUTCString()}`);
      }
      if (path) parts.push(`Path=${path}`);
      if (domain) parts.push(`Domain=${domain}`);
      if (sameSite) parts.push(`SameSite=${sameSite}`);
      if (secure) parts.push("Secure");
      document.cookie = parts.join("; ");
    },
    remove(name, { path = "/", domain } = {}) {
      this.set(name, "", { maxAge: 0, path, domain });
    }
  };
  var localStore = wrapArea(resolveArea("local"));
  var sessionStore = wrapArea(resolveArea("session"));
  var storage = {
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
    createNamespace(prefix, { type = "local" } = {}) {
      return (type === "session" ? sessionStore : localStore).namespace(prefix);
    },
    /** Listen for cross-tab storage changes (returns unsubscribe function) */
    onChange(handler, { key = null, prefix = "" } = {}) {
      if (typeof globalThis.addEventListener !== "function") return () => {
      };
      const prefixTag = prefix ? `${prefix}:` : "";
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
          event
        });
      };
      globalThis.addEventListener("storage", listener);
      return () => globalThis.removeEventListener("storage", listener);
    }
  };

  // src/core/idb.js
  function requireIndexedDB() {
    if (typeof globalThis.indexedDB === "undefined") {
      throw new Error("IndexedDB is not available in this environment.");
    }
    return globalThis.indexedDB;
  }
  function promisifyRequest(req) {
    return new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  function promisifyTransaction(tx) {
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error("IndexedDB transaction aborted"));
    });
  }
  function applyDeclarativeSchema(db, stores) {
    const list = Array.isArray(stores) ? stores : [stores];
    for (const def of list) {
      const spec = typeof def === "string" ? { name: def } : def;
      if (!spec?.name) continue;
      const store = db.objectStoreNames.contains(spec.name) ? null : db.createObjectStore(spec.name, {
        ...spec.keyPath !== void 0 ? { keyPath: spec.keyPath } : {},
        ...spec.autoIncrement !== void 0 ? { autoIncrement: spec.autoIncrement } : {}
      });
      if (store && Array.isArray(spec.indexes)) {
        for (const idx of spec.indexes) {
          if (!store.indexNames.contains(idx.name)) {
            store.createIndex(idx.name, idx.keyPath ?? idx.name, idx.options || {});
          }
        }
      }
    }
  }
  async function openDB(name, version = 1, upgradeOrStores = null) {
    const factory = requireIndexedDB();
    const db = await new Promise((resolve, reject) => {
      const req = factory.open(name, version);
      req.onupgradeneeded = (event) => {
        const database = req.result;
        if (typeof upgradeOrStores === "function") {
          upgradeOrStores(database, event.oldVersion, event.newVersion, req.transaction);
        } else if (upgradeOrStores) {
          applyDeclarativeSchema(database, upgradeOrStores);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error(`IndexedDB "${name}" upgrade blocked by another open connection.`));
    });
    function storeHandle(storeName) {
      return {
        async get(key) {
          const tx = db.transaction(storeName, "readonly");
          return promisifyRequest(tx.objectStore(storeName).get(key));
        },
        async getAll(query, count) {
          const tx = db.transaction(storeName, "readonly");
          return promisifyRequest(tx.objectStore(storeName).getAll(query, count));
        },
        async keys(query, count) {
          const tx = db.transaction(storeName, "readonly");
          return promisifyRequest(tx.objectStore(storeName).getAllKeys(query, count));
        },
        async count(query) {
          const tx = db.transaction(storeName, "readonly");
          return promisifyRequest(tx.objectStore(storeName).count(query));
        },
        async set(value, key) {
          const tx = db.transaction(storeName, "readwrite");
          const store = tx.objectStore(storeName);
          const req = key !== void 0 ? store.put(value, key) : store.put(value);
          const [result] = await Promise.all([promisifyRequest(req), promisifyTransaction(tx)]);
          return result;
        },
        put(value, key) {
          return this.set(value, key);
        },
        async add(value, key) {
          const tx = db.transaction(storeName, "readwrite");
          const store = tx.objectStore(storeName);
          const req = key !== void 0 ? store.add(value, key) : store.add(value);
          const [result] = await Promise.all([promisifyRequest(req), promisifyTransaction(tx)]);
          return result;
        },
        async delete(key) {
          const tx = db.transaction(storeName, "readwrite");
          const req = tx.objectStore(storeName).delete(key);
          await Promise.all([promisifyRequest(req), promisifyTransaction(tx)]);
        },
        remove(key) {
          return this.delete(key);
        },
        async clear() {
          const tx = db.transaction(storeName, "readwrite");
          const req = tx.objectStore(storeName).clear();
          await Promise.all([promisifyRequest(req), promisifyTransaction(tx)]);
        },
        async getByIndex(indexName, query, { all = false, count } = {}) {
          const tx = db.transaction(storeName, "readonly");
          const index = tx.objectStore(storeName).index(indexName);
          return promisifyRequest(all ? index.getAll(query, count) : index.get(query));
        }
      };
    }
    return {
      raw: db,
      name: db.name,
      version: db.version,
      store: storeHandle,
      async transaction(storeNames, mode, fn) {
        const tx = db.transaction(storeNames, mode);
        const result = await fn(tx);
        await promisifyTransaction(tx);
        return result;
      },
      close() {
        db.close();
      }
    };
  }
  function deleteDB(name) {
    const factory = requireIndexedDB();
    return new Promise((resolve, reject) => {
      const req = factory.deleteDatabase(name);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error(`Deleting IndexedDB "${name}" is blocked.`));
    });
  }
  var defaultKvPromise = null;
  function getDefaultKvStore() {
    if (!defaultKvPromise) {
      defaultKvPromise = openDB("__cqmbo_utils_kv__", 1, ["kv"]).then((db) => db.store("kv"));
    }
    return defaultKvPromise;
  }
  var idb = {
    openDB,
    deleteDB,
    /** Zero-config key-value helpers backed by a default IndexedDB store */
    async get(key, fallback = void 0) {
      const store = await getDefaultKvStore();
      const val = await store.get(key);
      return val === void 0 ? fallback : val;
    },
    async set(key, value) {
      const store = await getDefaultKvStore();
      return store.set(value, key);
    },
    async remove(key) {
      const store = await getDefaultKvStore();
      return store.delete(key);
    },
    async clear() {
      const store = await getDefaultKvStore();
      return store.clear();
    },
    async keys() {
      const store = await getDefaultKvStore();
      return store.keys();
    },
    async entries() {
      const store = await getDefaultKvStore();
      const [keys, values] = await Promise.all([store.keys(), store.getAll()]);
      return keys.map((k, i) => [k, values[i]]);
    }
  };

  // src/core/events.js
  var EventEmitter = class {
    constructor() {
      this._listeners = /* @__PURE__ */ new Map();
    }
    on(event, handler) {
      if (typeof handler !== "function") throw new TypeError("Event handler must be a function");
      let set = this._listeners.get(event);
      if (!set) {
        set = /* @__PURE__ */ new Set();
        this._listeners.set(event, set);
      }
      set.add(handler);
      return () => this.off(event, handler);
    }
    once(event, handler) {
      const wrapper = (...args) => {
        this.off(event, wrapper);
        return handler(...args);
      };
      wrapper._original = handler;
      return this.on(event, wrapper);
    }
    off(event, handler) {
      if (!handler) {
        this._listeners.delete(event);
        return this;
      }
      const set = this._listeners.get(event);
      if (!set) return this;
      for (const fn of set) {
        if (fn === handler || fn._original === handler) set.delete(fn);
      }
      if (set.size === 0) this._listeners.delete(event);
      return this;
    }
    emit(event, ...args) {
      const handlers = this._listeners.get(event);
      if (handlers) {
        for (const fn of Array.from(handlers)) fn(...args);
      }
      if (event !== "*") {
        const wildcards = this._listeners.get("*");
        if (wildcards) {
          for (const fn of Array.from(wildcards)) fn(event, ...args);
        }
      }
      return this;
    }
    async emitAsync(event, ...args) {
      const results = [];
      const handlers = this._listeners.get(event);
      if (handlers) {
        for (const fn of Array.from(handlers)) results.push(await fn(...args));
      }
      if (event !== "*") {
        const wildcards = this._listeners.get("*");
        if (wildcards) {
          for (const fn of Array.from(wildcards)) results.push(await fn(event, ...args));
        }
      }
      return results;
    }
    waitFor(event, { timeout = 0, filter = null } = {}) {
      return new Promise((resolve, reject) => {
        let timer = null;
        const off = this.on(event, (...args) => {
          if (filter && !filter(...args)) return;
          if (timer) clearTimeout(timer);
          off();
          resolve(args.length <= 1 ? args[0] : args);
        });
        if (timeout > 0) {
          timer = setTimeout(() => {
            off();
            reject(new Error(`Timed out waiting for event "${String(event)}" after ${timeout}ms`));
          }, timeout);
        }
      });
    }
    listenerCount(event) {
      return this._listeners.get(event)?.size || 0;
    }
    eventNames() {
      return Array.from(this._listeners.keys());
    }
    clear(event) {
      if (event !== void 0) this._listeners.delete(event);
      else this._listeners.clear();
      return this;
    }
  };
  function createEventBus() {
    return new EventEmitter();
  }
  var events = {
    EventEmitter,
    createEventBus,
    /** Attach a DOM event listener and return an unsubscribe function */
    on(target, eventName, handler, options) {
      target.addEventListener(eventName, handler, options);
      return () => target.removeEventListener(eventName, handler, options);
    },
    once(target, eventName, handler, options = {}) {
      const opts = typeof options === "boolean" ? { capture: options, once: true } : { ...options, once: true };
      return this.on(target, eventName, handler, opts);
    },
    /** Delegated DOM event listener matching `selector` inside `root` */
    delegate(root, eventName, selector, handler, options) {
      const listener = (event) => {
        const origin = event.target instanceof Element ? event.target : event.target?.parentElement;
        const matched = origin?.closest(selector);
        if (matched && root.contains(matched)) {
          handler.call(matched, event, matched);
        }
      };
      return this.on(root, eventName, listener, options);
    },
    dispatch(target, name, detail = null, { bubbles = true, cancelable = true, composed = false } = {}) {
      const evt = new CustomEvent(name, { detail, bubbles, cancelable, composed });
      return target.dispatchEvent(evt);
    }
  };

  // src/core/input.js
  var IS_MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
  var KEY_ALIASES = {
    esc: "escape",
    return: "enter",
    space: " ",
    spacebar: " ",
    del: "delete",
    up: "arrowup",
    down: "arrowdown",
    left: "arrowleft",
    right: "arrowright"
  };
  var FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
  function normalizeKey(key) {
    const lower = String(key).toLowerCase();
    return KEY_ALIASES[lower] ?? lower;
  }
  function parseShortcut(combo) {
    const parts = String(combo).toLowerCase().split("+").map((p) => p.trim()).filter(Boolean);
    const spec = { ctrl: false, alt: false, shift: false, meta: false, key: "" };
    for (const part of parts) {
      if (part === "mod") {
        if (IS_MAC) spec.meta = true;
        else spec.ctrl = true;
      } else if (part === "ctrl" || part === "control") {
        spec.ctrl = true;
      } else if (part === "alt" || part === "option") {
        spec.alt = true;
      } else if (part === "shift") {
        spec.shift = true;
      } else if (part === "meta" || part === "cmd" || part === "command" || part === "super") {
        spec.meta = true;
      } else {
        spec.key = normalizeKey(part);
      }
    }
    return spec;
  }
  function isEditableElement(el) {
    if (!el || !(el instanceof Element)) return false;
    const tag = el.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
    return Boolean(el.isContentEditable);
  }
  var input = {
    /** Register a keyboard shortcut like "mod+k" or "ctrl+shift+p" (returns unsubscribe fn) */
    onShortcut(combo, handler, { target = globalThis, preventDefault = true, ignoreInputs = true } = {}) {
      const spec = parseShortcut(combo);
      const listener = (event) => {
        if (ignoreInputs && isEditableElement(event.target)) return;
        if (event.ctrlKey !== spec.ctrl) return;
        if (event.altKey !== spec.alt) return;
        if (event.shiftKey !== spec.shift) return;
        if (event.metaKey !== spec.meta) return;
        if (normalizeKey(event.key) !== spec.key) return;
        if (preventDefault) event.preventDefault();
        handler(event);
      };
      target.addEventListener("keydown", listener);
      return () => target.removeEventListener("keydown", listener);
    },
    bindShortcuts(map, options = {}) {
      const unsubs = Object.entries(map).map(([combo, fn]) => this.onShortcut(combo, fn, options));
      return () => unsubs.forEach((off) => off());
    },
    /** Track currently held keys */
    createKeyTracker(target = globalThis) {
      const pressed = /* @__PURE__ */ new Set();
      const onDown = (e) => pressed.add(normalizeKey(e.key));
      const onUp = (e) => pressed.delete(normalizeKey(e.key));
      const onBlur = () => pressed.clear();
      target.addEventListener("keydown", onDown);
      target.addEventListener("keyup", onUp);
      target.addEventListener("blur", onBlur);
      return {
        isPressed: (key) => pressed.has(normalizeKey(key)),
        getPressed: () => Array.from(pressed),
        destroy() {
          target.removeEventListener("keydown", onDown);
          target.removeEventListener("keyup", onUp);
          target.removeEventListener("blur", onBlur);
          pressed.clear();
        }
      };
    },
    async copyText(text2) {
      const str = String(text2);
      if (globalThis.navigator?.clipboard?.writeText) {
        try {
          await globalThis.navigator.clipboard.writeText(str);
          return true;
        } catch {
        }
      }
      if (typeof document === "undefined") return false;
      const ta = document.createElement("textarea");
      ta.value = str;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:-9999px;left:-9999px;opacity:0;";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } finally {
        ta.remove();
      }
      return ok;
    },
    async readText() {
      if (!globalThis.navigator?.clipboard?.readText) {
        throw new Error("Clipboard readText API is unavailable.");
      }
      return globalThis.navigator.clipboard.readText();
    },
    serializeForm(form) {
      const fd = new FormData(form);
      const out = {};
      for (const [key, val] of fd.entries()) {
        if (key in out) {
          out[key] = Array.isArray(out[key]) ? [...out[key], val] : [out[key], val];
        } else {
          out[key] = val;
        }
      }
      return out;
    },
    fillForm(form, data = {}) {
      for (const [name, value] of Object.entries(data)) {
        const elements = form.elements.namedItem(name);
        if (!elements) continue;
        const list = elements instanceof RadioNodeList ? Array.from(elements) : [elements];
        for (const el of list) {
          if (el.type === "checkbox") {
            el.checked = Array.isArray(value) ? value.map(String).includes(el.value) : Boolean(value);
          } else if (el.type === "radio") {
            el.checked = String(el.value) === String(value);
          } else if (el.tagName === "SELECT" && el.multiple && Array.isArray(value)) {
            const vals = new Set(value.map(String));
            for (const opt of el.options) opt.selected = vals.has(opt.value);
          } else {
            el.value = value ?? "";
          }
        }
      }
      return form;
    },
    onOutsideClick(element, handler, { event = "pointerdown" } = {}) {
      if (typeof document === "undefined") return () => {
      };
      const listener = (e) => {
        if (element && !element.contains(e.target)) handler(e);
      };
      document.addEventListener(event, listener, true);
      return () => document.removeEventListener(event, listener, true);
    },
    /** Constrain Tab navigation inside `container` (returns cleanup function) */
    trapFocus(container) {
      const getFocusable = () => Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement
      );
      const onKeyDown = (e) => {
        if (e.key !== "Tab") return;
        const nodes = getFocusable();
        if (nodes.length === 0) {
          e.preventDefault();
          return;
        }
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && (document.activeElement === first || !container.contains(document.activeElement))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      };
      container.addEventListener("keydown", onKeyDown);
      return () => container.removeEventListener("keydown", onKeyDown);
    }
  };

  // src/core/dom.js
  function appendChild(parent, child) {
    if (child === null || child === void 0 || child === false) return;
    if (Array.isArray(child)) {
      for (const item of child) appendChild(parent, item);
    } else if (child instanceof Node) {
      parent.appendChild(child);
    } else {
      parent.appendChild(document.createTextNode(String(child)));
    }
  }
  var dom = {
    $(selector, root = document) {
      return root.querySelector(selector);
    },
    $$(selector, root = document) {
      return Array.from(root.querySelectorAll(selector));
    },
    byId(id) {
      return document.getElementById(id);
    },
    byAttr(name, value, root = document) {
      const selector = value === void 0 ? `[${escapeAttr(name)}]` : `[${escapeAttr(name)}="${escapeAttr(value)}"]`;
      return Array.from(root.querySelectorAll(selector));
    },
    closest(el, selector) {
      return el instanceof Element ? el.closest(selector) : null;
    },
    matches(el, selector) {
      return el instanceof Element ? el.matches(selector) : false;
    },
    /** Create an element with attrs, styles, dataset, event handlers, and children */
    create(tag, attrs = {}, ...children) {
      const el = document.createElement(tag);
      if (isPlainObject(attrs)) {
        this.setAttrs(el, attrs);
      } else if (attrs !== null && attrs !== void 0) {
        appendChild(el, attrs);
      }
      for (const child of children) appendChild(el, child);
      return el;
    },
    setAttrs(el, attrs = {}) {
      for (const [key, val] of Object.entries(attrs)) {
        if (val === null || val === void 0 || val === false) {
          el.removeAttribute(key);
        } else if (key === "class" || key === "className") {
          el.className = Array.isArray(val) ? val.filter(Boolean).join(" ") : String(val);
        } else if (key === "style") {
          if (isPlainObject(val)) this.setStyles(el, val);
          else el.style.cssText = String(val);
        } else if (key === "dataset" && isPlainObject(val)) {
          for (const [dk, dv] of Object.entries(val)) {
            if (dv === null || dv === void 0) delete el.dataset[dk];
            else el.dataset[dk] = String(dv);
          }
        } else if (key === "text") {
          el.textContent = String(val);
        } else if (key === "html") {
          el.innerHTML = String(val);
        } else if (key.startsWith("on") && typeof val === "function") {
          el.addEventListener(key.slice(2).toLowerCase(), val);
        } else if (val === true) {
          el.setAttribute(key, "");
        } else {
          el.setAttribute(key, String(val));
        }
      }
      return el;
    },
    setStyles(el, styles = {}) {
      for (const [prop, val] of Object.entries(styles)) {
        if (prop.startsWith("--")) {
          el.style.setProperty(prop, val === null || val === void 0 ? "" : String(val));
        } else {
          el.style[prop] = val === null || val === void 0 ? "" : String(val);
        }
      }
      return el;
    },
    addClass(el, ...names) {
      el.classList.add(...names.flat().filter(Boolean));
      return el;
    },
    removeClass(el, ...names) {
      el.classList.remove(...names.flat().filter(Boolean));
      return el;
    },
    toggleClass(el, name, force) {
      return el.classList.toggle(name, force);
    },
    hasClass(el, name) {
      return el.classList.contains(name);
    },
    empty(el) {
      el.replaceChildren();
      return el;
    },
    remove(el) {
      if (el?.parentNode) el.parentNode.removeChild(el);
    },
    insertAfter(newNode, referenceNode) {
      referenceNode.parentNode?.insertBefore(newNode, referenceNode.nextSibling);
      return newNode;
    },
    wrap(el, wrapper) {
      el.parentNode?.insertBefore(wrapper, el);
      wrapper.appendChild(el);
      return wrapper;
    },
    rect(el) {
      return el.getBoundingClientRect();
    },
    isVisible(el) {
      if (!el || !(el instanceof Element)) return false;
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) {
        return false;
      }
      const r = el.getBoundingClientRect();
      return r.width > 0 || r.height > 0;
    },
    inViewport(el, { partial = true } = {}) {
      const r = el.getBoundingClientRect();
      const vw = window.innerWidth || document.documentElement.clientWidth;
      const vh = window.innerHeight || document.documentElement.clientHeight;
      if (partial) {
        return r.bottom > 0 && r.right > 0 && r.top < vh && r.left < vw;
      }
      return r.top >= 0 && r.left >= 0 && r.bottom <= vh && r.right <= vw;
    },
    scrollIntoView(el, { behavior = "smooth", block = "nearest", inline = "nearest" } = {}) {
      el?.scrollIntoView({ behavior, block, inline });
    },
    ready(fn) {
      if (document.readyState !== "loading") {
        fn();
      } else {
        document.addEventListener("DOMContentLoaded", fn, { once: true });
      }
    },
    waitForElement(selector, { root = document, timeout = 1e4 } = {}) {
      const existing = root.querySelector(selector);
      if (existing) return Promise.resolve(existing);
      return new Promise((resolve, reject) => {
        let timer = null;
        const target = root === document ? document.documentElement : root;
        const observer = new MutationObserver(() => {
          const found = root.querySelector(selector);
          if (found) {
            if (timer) clearTimeout(timer);
            observer.disconnect();
            resolve(found);
          }
        });
        observer.observe(target, { childList: true, subtree: true });
        if (timeout > 0) {
          timer = setTimeout(() => {
            observer.disconnect();
            reject(new Error(`Element "${selector}" not found within ${timeout}ms`));
          }, timeout);
        }
      });
    },
    observeMutations(target, callback, options = { childList: true, subtree: true }) {
      const observer = new MutationObserver(callback);
      observer.observe(target, options);
      return () => observer.disconnect();
    },
    observeIntersection(elements, callback, options = {}) {
      const observer = new IntersectionObserver(callback, options);
      const list = Array.isArray(elements) || elements instanceof NodeList ? elements : [elements];
      for (const el of list) observer.observe(el);
      return () => observer.disconnect();
    },
    observeResize(elements, callback, options) {
      const observer = new ResizeObserver(callback);
      const list = Array.isArray(elements) || elements instanceof NodeList ? elements : [elements];
      for (const el of list) observer.observe(el, options);
      return () => observer.disconnect();
    },
    injectStyle(cssText, { id, parent = document.head } = {}) {
      let style = id ? document.getElementById(id) : null;
      if (!style) {
        style = document.createElement("style");
        if (id) style.id = id;
        parent.appendChild(style);
      }
      style.textContent = cssText;
      return style;
    },
    injectScript(src, { async = true, defer = false, module = false, id, attrs = {}, parent = document.head } = {}) {
      if (id && document.getElementById(id)) return Promise.resolve(document.getElementById(id));
      return new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = src;
        script.async = async;
        script.defer = defer;
        if (module) script.type = "module";
        if (id) script.id = id;
        this.setAttrs(script, attrs);
        script.onload = () => resolve(script);
        script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
        parent.appendChild(script);
      });
    }
  };

  // src/network/url.js
  var FALLBACK_BASE = "http://localhost";
  function defaultBase() {
    return typeof globalThis.location?.href === "string" ? globalThis.location.href : FALLBACK_BASE;
  }
  function isAbsoluteUrl(input2) {
    return /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(String(input2));
  }
  function toUrlObject(input2, base = defaultBase()) {
    if (input2 instanceof URL) return new URL(input2.href);
    return new URL(String(input2), base);
  }
  function formatResult(urlObj, wasRelative) {
    return wasRelative ? `${urlObj.pathname}${urlObj.search}${urlObj.hash}` : urlObj.toString();
  }
  var url = {
    isValid(input2, base) {
      try {
        new URL(String(input2), base);
        return true;
      } catch {
        return false;
      }
    },
    parse(input2, base) {
      const u = toUrlObject(input2, base);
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
        params: this.getParams(u)
      };
    },
    getParams(input2 = defaultBase()) {
      const u = toUrlObject(input2);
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
    getParam(input2, key, fallback = null) {
      const u = toUrlObject(input2);
      return u.searchParams.has(key) ? u.searchParams.get(key) : fallback;
    },
    setParams(input2, params = {}, { merge = true } = {}) {
      const wasRelative = !(input2 instanceof URL) && !isAbsoluteUrl(input2);
      const u = toUrlObject(input2);
      if (!merge) u.search = "";
      for (const [key, val] of Object.entries(params)) {
        u.searchParams.delete(key);
        if (val === void 0 || val === null) continue;
        if (Array.isArray(val)) {
          for (const item of val) {
            if (item !== void 0 && item !== null) {
              u.searchParams.append(key, String(item));
            }
          }
        } else {
          u.searchParams.set(key, String(val));
        }
      }
      return formatResult(u, wasRelative);
    },
    removeParams(input2, keys = []) {
      const wasRelative = !(input2 instanceof URL) && !isAbsoluteUrl(input2);
      const u = toUrlObject(input2);
      const list = Array.isArray(keys) ? keys : [keys];
      for (const key of list) u.searchParams.delete(key);
      return formatResult(u, wasRelative);
    },
    build(base, params = {}, hash2 = "") {
      const withParams = this.setParams(base, params, { merge: true });
      if (!hash2) return withParams;
      const cleanHash = String(hash2).startsWith("#") ? String(hash2) : `#${hash2}`;
      return `${withParams.split("#")[0]}${cleanHash}`;
    },
    join(...parts) {
      const filtered = parts.filter((p) => p !== null && p !== void 0 && String(p) !== "").map(String);
      if (filtered.length === 0) return "";
      return filtered.reduce((acc, part, idx) => {
        if (idx === 0) return part.replace(/\/+$/, "");
        const cleanPart = part.replace(/^\/+/, "").replace(/\/+$/, "");
        return cleanPart ? `${acc}/${cleanPart}` : acc;
      }, "");
    },
    isSameOrigin(urlA, urlB = defaultBase()) {
      try {
        return toUrlObject(urlA).origin === toUrlObject(urlB).origin;
      } catch {
        return false;
      }
    },
    stripQueryAndHash(input2) {
      const wasRelative = !(input2 instanceof URL) && !isAbsoluteUrl(input2);
      const u = toUrlObject(input2);
      u.search = "";
      u.hash = "";
      return formatResult(u, wasRelative);
    }
  };

  // src/core/nav.js
  var NAV_EVENT = "cqmbo:navigate";
  function emitNav(detail) {
    if (typeof globalThis.dispatchEvent === "function" && typeof CustomEvent === "function") {
      globalThis.dispatchEvent(new CustomEvent(NAV_EVENT, { detail }));
    }
  }
  var nav = {
    href: () => globalThis.location?.href ?? "",
    origin: () => globalThis.location?.origin ?? "",
    pathname: () => globalThis.location?.pathname ?? "",
    search: () => globalThis.location?.search ?? "",
    hash: () => globalThis.location?.hash ?? "",
    go(targetUrl, { replace = false } = {}) {
      if (typeof globalThis.location === "undefined") return;
      if (replace) globalThis.location.replace(targetUrl);
      else globalThis.location.assign(targetUrl);
    },
    reload() {
      globalThis.location?.reload();
    },
    back() {
      if (globalThis.navigation?.canGoBack) return globalThis.navigation.back();
      globalThis.history?.back();
    },
    forward() {
      if (globalThis.navigation?.canGoForward) return globalThis.navigation.forward();
      globalThis.history?.forward();
    },
    pushState(targetUrl, state = {}) {
      const prev = this.href();
      globalThis.history?.pushState(state, "", targetUrl);
      emitNav({ from: prev, to: this.href(), state, type: "push" });
    },
    replaceState(targetUrl, state = {}) {
      const prev = this.href();
      globalThis.history?.replaceState(state, "", targetUrl);
      emitNav({ from: prev, to: this.href(), state, type: "replace" });
    },
    getParams() {
      return url.getParams(this.href());
    },
    getParam(key, fallback = null) {
      return url.getParam(this.href(), key, fallback);
    },
    setParams(params = {}, { replace = true, merge = true } = {}) {
      const next = url.setParams(this.href(), params, { merge });
      if (replace) this.replaceState(next);
      else this.pushState(next);
      return next;
    },
    removeParams(keys = [], { replace = true } = {}) {
      const next = url.removeParams(this.href(), keys);
      if (replace) this.replaceState(next);
      else this.pushState(next);
      return next;
    },
    getHash() {
      return this.hash().replace(/^#/, "");
    },
    setHash(value, { replace = false } = {}) {
      const clean = value ? String(value).startsWith("#") ? String(value) : `#${value}` : "";
      const base = this.href().split("#")[0];
      const next = `${base}${clean}`;
      if (replace) this.replaceState(next);
      else this.pushState(next);
      return next;
    },
    /** Subscribe to SPA and browser route changes (returns unsubscribe function) */
    onRouteChange(handler) {
      if (typeof globalThis.addEventListener !== "function") return () => {
      };
      let lastHref = this.href();
      const notify = (type, event = null) => {
        const current = this.href();
        if (current === lastHref) return;
        const from = lastHref;
        lastHref = current;
        handler({
          from,
          to: current,
          pathname: this.pathname(),
          params: this.getParams(),
          hash: this.getHash(),
          type,
          event
        });
      };
      const onPop = (e) => notify("popstate", e);
      const onHash = (e) => notify("hashchange", e);
      const onCustom = (e) => notify(e.detail?.type || "navigate", e);
      globalThis.addEventListener("popstate", onPop);
      globalThis.addEventListener("hashchange", onHash);
      globalThis.addEventListener(NAV_EVENT, onCustom);
      const hasNavApi = typeof globalThis.navigation?.addEventListener === "function";
      const onNavEntry = (e) => notify("navigation", e);
      if (hasNavApi) {
        globalThis.navigation.addEventListener("currententrychange", onNavEntry);
      }
      return () => {
        globalThis.removeEventListener("popstate", onPop);
        globalThis.removeEventListener("hashchange", onHash);
        globalThis.removeEventListener(NAV_EVENT, onCustom);
        if (hasNavApi) {
          globalThis.navigation.removeEventListener("currententrychange", onNavEntry);
        }
      };
    },
    openTab(targetUrl, { features = "" } = {}) {
      const tokens = new Set(
        features.split(",").map((s) => s.trim()).filter(Boolean)
      );
      tokens.add("noopener");
      tokens.add("noreferrer");
      return globalThis.open?.(targetUrl, "_blank", Array.from(tokens).join(",")) ?? null;
    },
    getScroll() {
      return {
        x: globalThis.scrollX ?? globalThis.pageXOffset ?? 0,
        y: globalThis.scrollY ?? globalThis.pageYOffset ?? 0
      };
    },
    scrollToTop(behavior = "smooth") {
      globalThis.scrollTo?.({ top: 0, left: 0, behavior });
    }
  };

  // src/core/text.js
  var HTML_ESCAPE_MAP = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };
  var HTML_UNESCAPE_MAP = {
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&#39;": "'",
    "&#x27;": "'",
    "&apos;": "'",
    "&nbsp;": " "
  };
  function splitWords(str) {
    return String(str).replace(/([a-z\d])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2").replace(/[^a-zA-Z\d]+/g, " ").trim().split(/\s+/).filter(Boolean);
  }
  var text = {
    capitalize(str) {
      const s = String(str);
      return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
    },
    titleCase(str) {
      return String(str).toLowerCase().replace(/\b\w/g, (ch) => ch.toUpperCase());
    },
    camelCase(str) {
      const parts = splitWords(str);
      return parts.map(
        (w, idx) => idx === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
      ).join("");
    },
    pascalCase(str) {
      return splitWords(str).map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join("");
    },
    kebabCase(str) {
      return splitWords(str).map((w) => w.toLowerCase()).join("-");
    },
    snakeCase(str) {
      return splitWords(str).map((w) => w.toLowerCase()).join("_");
    },
    constantCase(str) {
      return splitWords(str).map((w) => w.toUpperCase()).join("_");
    },
    slugify(str, { separator = "-", lowercase = true } = {}) {
      let out = String(str).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9\s-_]/g, "").trim().replace(/[\s-_]+/g, separator);
      const esc = escapeRegex(separator);
      out = out.replace(new RegExp(`^${esc}+|${esc}+$`, "g"), "");
      return lowercase ? out.toLowerCase() : out;
    },
    truncate(str, maxLength = 100, { suffix = "...", wordBoundary = false } = {}) {
      const s = String(str);
      if (s.length <= maxLength) return s;
      const cutLen = Math.max(0, maxLength - suffix.length);
      let sliced = s.slice(0, cutLen);
      if (wordBoundary) {
        const lastSpace = sliced.lastIndexOf(" ");
        if (lastSpace > 0) sliced = sliced.slice(0, lastSpace);
      }
      return `${sliced.trimEnd()}${suffix}`;
    },
    padStart(str, length, char = " ") {
      return String(str).padStart(length, char);
    },
    padEnd(str, length, char = " ") {
      return String(str).padEnd(length, char);
    },
    collapseWhitespace(str) {
      return String(str).replace(/\s+/g, " ").trim();
    },
    isBlank(str) {
      return str === null || str === void 0 || String(str).trim().length === 0;
    },
    reverse(str) {
      return Array.from(String(str)).reverse().join("");
    },
    lines(str, { trim = false, skipEmpty = false } = {}) {
      let list = String(str).split(/\r?\n/);
      if (trim) list = list.map((l) => l.trim());
      if (skipEmpty) list = list.filter((l) => l.length > 0);
      return list;
    },
    words(str) {
      return splitWords(str);
    },
    wordCount(str) {
      return splitWords(str).length;
    },
    indent(str, spaces = 2, char = " ") {
      const pad = char.repeat(spaces);
      return String(str).split(/\r?\n/).map((line) => line.length ? `${pad}${line}` : line).join("\n");
    },
    dedent(str) {
      const rawLines = String(str).split(/\r?\n/);
      const nonEmpty = rawLines.filter((l) => l.trim().length > 0);
      if (nonEmpty.length === 0) return String(str).trim();
      const minIndent = Math.min(...nonEmpty.map((l) => l.match(/^[ \t]*/)[0].length));
      return rawLines.map((l) => l.slice(minIndent)).join("\n").trim();
    },
    escapeHtml(str) {
      return String(str).replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch]);
    },
    unescapeHtml(str) {
      return String(str).replace(
        /&(?:amp|lt|gt|quot|#39|#x27|apos|nbsp);/g,
        (entity) => HTML_UNESCAPE_MAP[entity] ?? entity
      );
    },
    stripHtml(html) {
      return this.unescapeHtml(String(html).replace(/<[^>]*>/g, ""));
    },
    /** Interpolate {{path}} tokens against a data object */
    template(tpl, data = {}, { fallback = "" } = {}) {
      return String(tpl).replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_, path) => {
        const val = collection.getPath(data, path, void 0);
        return val === void 0 || val === null ? String(fallback) : String(val);
      });
    },
    countOccurrences(str, sub, { caseSensitive = true } = {}) {
      const haystack = caseSensitive ? String(str) : String(str).toLowerCase();
      const needle = caseSensitive ? String(sub) : String(sub).toLowerCase();
      if (!needle) return 0;
      let count = 0;
      let pos = 0;
      while ((pos = haystack.indexOf(needle, pos)) !== -1) {
        count++;
        pos += needle.length;
      }
      return count;
    },
    levenshtein(a, b) {
      const s1 = String(a);
      const s2 = String(b);
      const m = s1.length;
      const n = s2.length;
      if (m === 0) return n;
      if (n === 0) return m;
      const dp = Array.from({ length: n + 1 }, (_, j) => j);
      for (let i = 1; i <= m; i++) {
        let prev = dp[0];
        dp[0] = i;
        for (let j = 1; j <= n; j++) {
          const temp = dp[j];
          const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
          dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
          prev = temp;
        }
      }
      return dp[n];
    },
    similarity(a, b) {
      const s1 = String(a);
      const s2 = String(b);
      const maxLen = Math.max(s1.length, s2.length);
      if (maxLen === 0) return 1;
      return 1 - this.levenshtein(s1, s2) / maxLen;
    },
    mask(str, { visibleStart = 2, visibleEnd = 2, maskChar = "*" } = {}) {
      const s = String(str);
      if (s.length <= visibleStart + visibleEnd) return maskChar.repeat(s.length);
      const maskedLen = s.length - visibleStart - visibleEnd;
      return `${s.slice(0, visibleStart)}${maskChar.repeat(maskedLen)}${visibleEnd > 0 ? s.slice(-visibleEnd) : ""}`;
    },
    randomString(length = 16, {
      charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",
      secure = false
    } = {}) {
      if (!charset.length) throw new Error("Charset must not be empty");
      let out = "";
      for (let i = 0; i < length; i++) {
        const idx = crypto.randomNumber(0, charset.length - 1, { integer: true, secure });
        out += charset[idx];
      }
      return out;
    }
  };

  // src/core/encode.js
  var encode = {
    utf8Encode(str) {
      return new TextEncoder().encode(String(str));
    },
    utf8Decode(bytes) {
      return new TextDecoder().decode(toBytes(bytes));
    },
    base64Encode(input2) {
      return bytesToBase64(toBytes(input2));
    },
    base64Decode(b64, { asBytes = false } = {}) {
      const bytes = base64ToBytes(b64);
      return asBytes ? bytes : new TextDecoder().decode(bytes);
    },
    base64UrlEncode(input2) {
      return this.base64Encode(input2).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
    },
    base64UrlDecode(b64url, { asBytes = false } = {}) {
      let b64 = String(b64url).replace(/-/g, "+").replace(/_/g, "/");
      const pad = b64.length % 4;
      if (pad) b64 += "=".repeat(4 - pad);
      return this.base64Decode(b64, { asBytes });
    },
    hexEncode(input2) {
      return bytesToHex(toBytes(input2));
    },
    hexDecode(hex, { asBytes = false } = {}) {
      const clean = String(hex).trim().replace(/^0x/i, "");
      if (clean.length % 2 !== 0 || /[^0-9a-fA-F]/.test(clean)) {
        throw new Error("Invalid hex string");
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
        if (v === void 0 || v === null) continue;
        if (Array.isArray(v)) {
          for (const item of v) {
            if (item !== void 0 && item !== null) search.append(k, String(item));
          }
        } else {
          search.set(k, String(v));
        }
      }
      return search.toString();
    },
    queryDecode(queryString) {
      const clean = String(queryString).replace(/^\?/, "");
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
      const parts = String(token).trim().split(".");
      if (parts.length < 2 || parts.length > 3) {
        throw new Error("Invalid JWT format");
      }
      const header = JSON.parse(this.base64UrlDecode(parts[0]));
      const payload = JSON.parse(this.base64UrlDecode(parts[1]));
      return {
        header,
        payload,
        signature: parts[2] ?? ""
      };
    },
    jsonSafeParse(str, fallback = null) {
      try {
        return JSON.parse(String(str));
      } catch {
        return fallback;
      }
    },
    jsonSafeStringify(value, { space = 0, fallback = "" } = {}) {
      const seen = /* @__PURE__ */ new WeakSet();
      try {
        return JSON.stringify(
          value,
          (_, val) => {
            if (typeof val === "bigint") return val.toString();
            if (val !== null && typeof val === "object") {
              if (seen.has(val)) return "[Circular]";
              seen.add(val);
            }
            return val;
          },
          space
        );
      } catch {
        return fallback;
      }
    }
  };

  // src/core/time.js
  var UNIT_MS = {
    ms: 1,
    millisecond: 1,
    milliseconds: 1,
    s: 1e3,
    sec: 1e3,
    second: 1e3,
    seconds: 1e3,
    m: 6e4,
    min: 6e4,
    minute: 6e4,
    minutes: 6e4,
    h: 36e5,
    hr: 36e5,
    hour: 36e5,
    hours: 36e5,
    d: 864e5,
    day: 864e5,
    days: 864e5,
    w: 6048e5,
    week: 6048e5,
    weeks: 6048e5
  };
  var SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var LONG_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var LONG_MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
  ];
  function normalizeUnit(unit) {
    const key = String(unit).toLowerCase().trim();
    if (!(key in UNIT_MS)) throw new Error(`Unsupported time unit: "${unit}"`);
    return key;
  }
  var time = {
    now: () => Date.now(),
    unix: () => Math.floor(Date.now() / 1e3),
    toDate(input2 = Date.now()) {
      if (input2 instanceof Date) return new Date(input2.getTime());
      if (typeof input2 === "number") {
        return new Date(Math.abs(input2) < 1e11 ? input2 * 1e3 : input2);
      }
      return new Date(input2);
    },
    isValid(input2) {
      const d = this.toDate(input2);
      return !Number.isNaN(d.getTime());
    },
    iso(input2 = Date.now()) {
      return this.toDate(input2).toISOString();
    },
    format(input2 = Date.now(), pattern = "YYYY-MM-DD HH:mm:ss", { utc = false } = {}) {
      const d = this.toDate(input2);
      if (Number.isNaN(d.getTime())) return "Invalid Date";
      const year = utc ? d.getUTCFullYear() : d.getFullYear();
      const month = utc ? d.getUTCMonth() : d.getMonth();
      const date = utc ? d.getUTCDate() : d.getDate();
      const day = utc ? d.getUTCDay() : d.getDay();
      const hours = utc ? d.getUTCHours() : d.getHours();
      const minutes = utc ? d.getUTCMinutes() : d.getMinutes();
      const seconds = utc ? d.getUTCSeconds() : d.getSeconds();
      const ms = utc ? d.getUTCMilliseconds() : d.getMilliseconds();
      const hours12 = hours % 12 || 12;
      const pad = (n, len = 2) => String(n).padStart(len, "0");
      const offsetMin = utc ? 0 : -d.getTimezoneOffset();
      const sign = offsetMin >= 0 ? "+" : "-";
      const absOff = Math.abs(offsetMin);
      const tz = utc ? "Z" : `${sign}${pad(Math.floor(absOff / 60))}:${pad(absOff % 60)}`;
      const tokens = {
        YYYY: String(year),
        YY: String(year).slice(-2),
        MMMM: LONG_MONTHS[month],
        MMM: SHORT_MONTHS[month],
        MM: pad(month + 1),
        M: String(month + 1),
        DD: pad(date),
        D: String(date),
        dddd: LONG_DAYS[day],
        ddd: SHORT_DAYS[day],
        HH: pad(hours),
        H: String(hours),
        hh: pad(hours12),
        h: String(hours12),
        mm: pad(minutes),
        m: String(minutes),
        ss: pad(seconds),
        s: String(seconds),
        SSS: pad(ms, 3),
        A: hours >= 12 ? "PM" : "AM",
        a: hours >= 12 ? "pm" : "am",
        Z: tz
      };
      return String(pattern).replace(
        /YYYY|YY|MMMM|MMM|MM|M|DD|D|dddd|ddd|HH|H|hh|h|mm|m|ss|s|SSS|A|a|Z/g,
        (tok) => tokens[tok]
      );
    },
    add(input2, amount, unit = "ms") {
      const d = this.toDate(input2);
      const u = normalizeUnit(unit);
      return new Date(d.getTime() + amount * UNIT_MS[u]);
    },
    subtract(input2, amount, unit = "ms") {
      return this.add(input2, -amount, unit);
    },
    diff(dateA, dateB, unit = "ms") {
      const a = this.toDate(dateA).getTime();
      const b = this.toDate(dateB).getTime();
      const u = normalizeUnit(unit);
      return (a - b) / UNIT_MS[u];
    },
    startOf(input2, unit = "day") {
      const d = this.toDate(input2);
      const u = String(unit).toLowerCase();
      if (u === "year") d.setMonth(0, 1);
      if (u === "year" || u === "month") d.setDate(1);
      if (u === "week") d.setDate(d.getDate() - d.getDay());
      if (u === "year" || u === "month" || u === "week" || u === "day") d.setHours(0, 0, 0, 0);
      else if (u === "hour") d.setMinutes(0, 0, 0);
      else if (u === "minute") d.setSeconds(0, 0);
      else if (u === "second") d.setMilliseconds(0);
      return d;
    },
    endOf(input2, unit = "day") {
      const d = this.toDate(input2);
      const u = String(unit).toLowerCase();
      if (u === "year") d.setMonth(11, 31);
      if (u === "month") d.setMonth(d.getMonth() + 1, 0);
      if (u === "week") d.setDate(d.getDate() + (6 - d.getDay()));
      if (u === "year" || u === "month" || u === "week" || u === "day") d.setHours(23, 59, 59, 999);
      else if (u === "hour") d.setMinutes(59, 59, 999);
      else if (u === "minute") d.setSeconds(59, 999);
      else if (u === "second") d.setMilliseconds(999);
      return d;
    },
    isSameDay(a, b) {
      const da = this.toDate(a);
      const db = this.toDate(b);
      return da.getFullYear() === db.getFullYear() && da.getMonth() === db.getMonth() && da.getDate() === db.getDate();
    },
    isBefore(a, b) {
      return this.toDate(a).getTime() < this.toDate(b).getTime();
    },
    isAfter(a, b) {
      return this.toDate(a).getTime() > this.toDate(b).getTime();
    },
    isBetween(target, start, end, { inclusive = true } = {}) {
      const t = this.toDate(target).getTime();
      const s = this.toDate(start).getTime();
      const e = this.toDate(end).getTime();
      return inclusive ? t >= s && t <= e : t > s && t < e;
    },
    relative(input2, { base = Date.now(), locale = "en" } = {}) {
      const diffSec = Math.round((this.toDate(input2).getTime() - this.toDate(base).getTime()) / 1e3);
      const divisions = [
        { amount: 60, unit: "second" },
        { amount: 60, unit: "minute" },
        { amount: 24, unit: "hour" },
        { amount: 7, unit: "day" },
        { amount: 4.34524, unit: "week" },
        { amount: 12, unit: "month" },
        { amount: Number.POSITIVE_INFINITY, unit: "year" }
      ];
      let duration = diffSec;
      let chosenUnit = "second";
      for (const div of divisions) {
        if (Math.abs(duration) < div.amount) {
          chosenUnit = div.unit;
          break;
        }
        duration /= div.amount;
      }
      const rounded = Math.round(duration);
      if (typeof Intl !== "undefined" && typeof Intl.RelativeTimeFormat === "function") {
        return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(rounded, chosenUnit);
      }
      const abs = Math.abs(rounded);
      const label = abs === 1 ? chosenUnit : `${chosenUnit}s`;
      return rounded < 0 ? `${abs} ${label} ago` : `in ${abs} ${label}`;
    },
    timeAgo(input2, options) {
      return this.relative(input2, options);
    },
    /** Parse duration strings like "1h 30m", "2d", or "500ms" into milliseconds */
    parseDuration(str) {
      if (typeof str === "number") return str;
      const regex2 = /(-?\d+(?:\.\d+)?)\s*(ms|milliseconds?|s|sec|seconds?|m|min|minutes?|h|hr|hours?|d|days?|w|weeks?)/gi;
      let total = 0;
      let matched = false;
      let m;
      while ((m = regex2.exec(String(str))) !== null) {
        matched = true;
        total += Number(m[1]) * UNIT_MS[m[2].toLowerCase()];
      }
      if (!matched) throw new Error(`Invalid duration string: "${str}"`);
      return total;
    },
    formatDuration(ms, { compact = true } = {}) {
      const sign = ms < 0 ? "-" : "";
      let rem = Math.abs(Math.floor(ms));
      if (rem === 0) return "0ms";
      const parts = [];
      const units = [
        ["d", 864e5],
        ["h", 36e5],
        ["m", 6e4],
        ["s", 1e3],
        ["ms", 1]
      ];
      for (const [label, size] of units) {
        if (rem >= size) {
          const val = Math.floor(rem / size);
          rem %= size;
          parts.push(`${val}${label}`);
        }
      }
      return `${sign}${compact ? parts.slice(0, 3).join(" ") : parts.join(" ")}`;
    },
    stopwatch() {
      const perf = typeof performance !== "undefined" ? performance : Date;
      let start = perf.now();
      let laps = [];
      return {
        elapsed: () => perf.now() - start,
        lap(label = `lap-${laps.length + 1}`) {
          const now = perf.now();
          const entry = { label, elapsed: now - start };
          laps.push(entry);
          return entry;
        },
        laps: () => [...laps],
        reset() {
          start = perf.now();
          laps = [];
        }
      };
    }
  };

  // src/core/math.js
  var math = {
    clamp(val, min, max) {
      if (min > max) [min, max] = [max, min];
      return Math.min(Math.max(val, min), max);
    },
    lerp(start, end, t) {
      return start + (end - start) * t;
    },
    inverseLerp(start, end, val) {
      if (start === end) return 0;
      return (val - start) / (end - start);
    },
    remap(val, inMin, inMax, outMin, outMax, { clamp = false } = {}) {
      const t = this.inverseLerp(inMin, inMax, val);
      const mapped = this.lerp(outMin, outMax, t);
      return clamp ? this.clamp(mapped, outMin, outMax) : mapped;
    },
    round(val, decimals = 0) {
      const factor = Math.pow(10, decimals);
      return Math.round((val + Number.EPSILON) * factor) / factor;
    },
    floor(val, decimals = 0) {
      const factor = Math.pow(10, decimals);
      return Math.floor(val * factor) / factor;
    },
    ceil(val, decimals = 0) {
      const factor = Math.pow(10, decimals);
      return Math.ceil(val * factor) / factor;
    },
    inRange(val, min, max, { inclusive = true } = {}) {
      if (min > max) [min, max] = [max, min];
      return inclusive ? val >= min && val <= max : val > min && val < max;
    },
    approxEqual(a, b, epsilon = 1e-9) {
      return Math.abs(a - b) <= epsilon;
    },
    toPercent(part, total, decimals = 2) {
      if (!total) return 0;
      return this.round(part / total * 100, decimals);
    },
    sum(nums) {
      return nums.reduce((acc, n) => acc + Number(n), 0);
    },
    mean(nums) {
      if (!nums.length) return 0;
      return this.sum(nums) / nums.length;
    },
    average(nums) {
      return this.mean(nums);
    },
    median(nums) {
      if (!nums.length) return 0;
      const sorted = [...nums].map(Number).sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    },
    min(nums) {
      return nums.length ? Math.min(...nums) : Infinity;
    },
    max(nums) {
      return nums.length ? Math.max(...nums) : -Infinity;
    },
    range(nums) {
      return nums.length ? this.max(nums) - this.min(nums) : 0;
    },
    variance(nums, { sample = false } = {}) {
      if (nums.length <= (sample ? 1 : 0)) return 0;
      const avg = this.mean(nums);
      const sqDiffs = nums.reduce((acc, n) => acc + Math.pow(Number(n) - avg, 2), 0);
      return sqDiffs / (sample ? nums.length - 1 : nums.length);
    },
    stdDev(nums, { sample = false } = {}) {
      return Math.sqrt(this.variance(nums, { sample }));
    },
    percentile(nums, p) {
      if (!nums.length) return 0;
      const sorted = [...nums].map(Number).sort((a, b) => a - b);
      const pct = this.clamp(p, 0, 100) / 100;
      const idx = (sorted.length - 1) * pct;
      const lo = Math.floor(idx);
      const hi = Math.ceil(idx);
      if (lo === hi) return sorted[lo];
      return this.lerp(sorted[lo], sorted[hi], idx - lo);
    },
    factorial(n) {
      const num = Math.floor(n);
      if (num < 0) throw new Error("Factorial is undefined for negative numbers");
      let res = 1;
      for (let i = 2; i <= num; i++) res *= i;
      return res;
    },
    gcd(a, b) {
      let x = Math.abs(Math.trunc(a));
      let y = Math.abs(Math.trunc(b));
      while (y !== 0) {
        [x, y] = [y, x % y];
      }
      return x;
    },
    lcm(a, b) {
      if (a === 0 || b === 0) return 0;
      return Math.abs(Math.trunc(a) * Math.trunc(b)) / this.gcd(a, b);
    },
    isPrime(n) {
      const num = Math.trunc(n);
      if (num <= 1) return false;
      if (num <= 3) return true;
      if (num % 2 === 0 || num % 3 === 0) return false;
      for (let i = 5; i * i <= num; i += 6) {
        if (num % i === 0 || num % (i + 2) === 0) return false;
      }
      return true;
    },
    degToRad: (deg) => deg * Math.PI / 180,
    radToDeg: (rad) => rad * 180 / Math.PI,
    distance(x1, y1, x2, y2) {
      return Math.hypot(x2 - x1, y2 - y1);
    }
  };

  // src/core/regex.js
  var PATTERNS = Object.freeze({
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
    alphanumeric: /^[a-zA-Z0-9]+$/
  });
  function ensureGlobal(pattern) {
    const re = pattern instanceof RegExp ? pattern : new RegExp(String(pattern), "g");
    if (re.global) return new RegExp(re.source, re.flags);
    return new RegExp(re.source, `${re.flags}g`);
  }
  var regex = {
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
        groups: m.groups ? { ...m.groups } : {}
      }));
    },
    replaceAll(str, pattern, replacement) {
      const re = ensureGlobal(pattern);
      return String(str).replace(re, replacement);
    },
    /** Compile a pattern with named/ordered flags safely */
    createMatcher(pattern, flags = "") {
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
        all: (s, group = 0) => regex.extractAll(s, re, group)
      };
    }
  };

  // src/core/iframe.js
  var CHANNEL_NS = "__cqmbo_iframe_rpc__";
  function resolveWindow(target) {
    if (!target) return null;
    if (typeof HTMLIFrameElement !== "undefined" && target instanceof HTMLIFrameElement) {
      return target.contentWindow;
    }
    try {
      if ("contentWindow" in target && target.contentWindow) {
        return target.contentWindow;
      }
    } catch {
    }
    return target;
  }
  var iframe = {
    /** Create and configure an <iframe> element */
    create({
      src,
      srcdoc,
      id,
      title = "Embedded frame",
      sandbox,
      allow,
      loading = "lazy",
      referrerPolicy = "no-referrer",
      styles = {},
      attrs = {}
    } = {}) {
      const el = document.createElement("iframe");
      el.title = title;
      el.loading = loading;
      el.referrerPolicy = referrerPolicy;
      if (id) el.id = id;
      if (src !== void 0) el.src = src;
      if (srcdoc !== void 0) el.srcdoc = srcdoc;
      if (sandbox !== void 0) {
        el.setAttribute("sandbox", Array.isArray(sandbox) ? sandbox.join(" ") : String(sandbox));
      }
      if (allow !== void 0) {
        el.setAttribute("allow", Array.isArray(allow) ? allow.join("; ") : String(allow));
      }
      dom.setAttrs(el, attrs);
      dom.setStyles(el, {
        border: "0",
        width: "100%",
        ...styles
      });
      return el;
    },
    /** Create, mount into `parent`, and resolve once loaded */
    inject(parent = document.body, options = {}) {
      const el = this.create(options);
      return new Promise((resolve, reject) => {
        el.addEventListener("load", () => resolve(el), { once: true });
        el.addEventListener("error", (err) => reject(err), { once: true });
        parent.appendChild(el);
      });
    },
    destroy(el) {
      if (!el) return;
      try {
        el.src = "about:blank";
      } catch {
      }
      el.remove();
    },
    isEmbedded() {
      try {
        return globalThis.self !== globalThis.top;
      } catch {
        return true;
      }
    },
    /** Send a structured postMessage to a target window or <iframe> element */
    send(target, type, payload = null, { targetOrigin = "*", transfer = [] } = {}) {
      const win = resolveWindow(target);
      if (!win || typeof win.postMessage !== "function") {
        throw new Error("Invalid postMessage target");
      }
      win.postMessage({ [CHANNEL_NS]: true, kind: "event", type, payload }, targetOrigin, transfer);
    },
    /** Listen for structured postMessages (returns unsubscribe function) */
    onMessage(handler, { origin = "*", source = null, type = null } = {}) {
      if (typeof globalThis.addEventListener !== "function") return () => {
      };
      const expectedWin = resolveWindow(source);
      const listener = (event) => {
        if (origin !== "*" && event.origin !== origin) return;
        if (expectedWin && event.source !== expectedWin) return;
        const data = event.data;
        if (!data || typeof data !== "object" || data[CHANNEL_NS] !== true) return;
        if (type && data.type !== type) return;
        handler(data.payload, { type: data.type, kind: data.kind, origin: event.origin, event });
      };
      globalThis.addEventListener("message", listener);
      return () => globalThis.removeEventListener("message", listener);
    },
    /** Send an RPC request over postMessage and await a correlated response */
    request(target, method, payload = null, { targetOrigin = "*", timeout = 5e3 } = {}) {
      const win = resolveWindow(target);
      if (!win || typeof win.postMessage !== "function") {
        throw new Error("Invalid postMessage target");
      }
      const id = crypto.randomId(12);
      return new Promise((resolve, reject) => {
        let timer = null;
        const cleanup = () => {
          if (timer) clearTimeout(timer);
          globalThis.removeEventListener("message", onReply);
        };
        const onReply = (event) => {
          if (targetOrigin !== "*" && event.origin !== targetOrigin) return;
          const msg = event.data;
          if (!msg || msg[CHANNEL_NS] !== true || msg.kind !== "response" || msg.id !== id) return;
          cleanup();
          if (msg.error) reject(new Error(msg.error));
          else resolve(msg.result);
        };
        globalThis.addEventListener("message", onReply);
        if (timeout > 0) {
          timer = setTimeout(() => {
            cleanup();
            reject(new Error(`Iframe RPC "${method}" timed out after ${timeout}ms`));
          }, timeout);
        }
        win.postMessage({ [CHANNEL_NS]: true, kind: "request", id, method, payload }, targetOrigin);
      });
    },
    /** Bidirectional RPC + event bridge between parent and iframe */
    createBridge(target, { origin = "*" } = {}) {
      const handlers = /* @__PURE__ */ new Map();
      const eventListeners = /* @__PURE__ */ new Map();
      const targetWin = () => resolveWindow(target);
      const listener = async (event) => {
        if (origin !== "*" && event.origin !== origin) return;
        const expected = targetWin();
        if (expected && event.source !== expected) return;
        const msg = event.data;
        if (!msg || typeof msg !== "object" || msg[CHANNEL_NS] !== true) return;
        if (msg.kind === "request") {
          const fn = handlers.get(msg.method);
          const replyTarget = event.source || expected;
          const replyOrigin = event.origin && event.origin !== "null" ? event.origin : origin;
          if (!fn) {
            replyTarget?.postMessage(
              { [CHANNEL_NS]: true, kind: "response", id: msg.id, error: `Unknown method: ${msg.method}` },
              replyOrigin
            );
            return;
          }
          try {
            const result = await fn(msg.payload, event);
            replyTarget?.postMessage(
              { [CHANNEL_NS]: true, kind: "response", id: msg.id, result },
              replyOrigin
            );
          } catch (err) {
            replyTarget?.postMessage(
              { [CHANNEL_NS]: true, kind: "response", id: msg.id, error: err?.message || String(err) },
              replyOrigin
            );
          }
        } else if (msg.kind === "event") {
          const set = eventListeners.get(msg.type);
          if (set) {
            for (const cb of Array.from(set)) cb(msg.payload, event);
          }
        }
      };
      globalThis.addEventListener("message", listener);
      return {
        handle(method, fn) {
          handlers.set(method, fn);
          return () => handlers.delete(method);
        },
        on(type, cb) {
          let set = eventListeners.get(type);
          if (!set) {
            set = /* @__PURE__ */ new Set();
            eventListeners.set(type, set);
          }
          set.add(cb);
          return () => set.delete(cb);
        },
        emit(type, payload = null) {
          iframe.send(targetWin(), type, payload, { targetOrigin: origin });
        },
        call(method, payload = null, options = {}) {
          return iframe.request(targetWin(), method, payload, { targetOrigin: origin, ...options });
        },
        destroy() {
          globalThis.removeEventListener("message", listener);
          handlers.clear();
          eventListeners.clear();
        }
      };
    },
    /** Automatically match same-origin iframe height to its document height */
    autoResize(el, { minHeight = 0, maxHeight = Infinity } = {}) {
      const update = () => {
        try {
          const doc = el.contentDocument;
          if (!doc?.documentElement) return;
          const raw = Math.max(
            doc.body?.scrollHeight || 0,
            doc.documentElement.scrollHeight || 0
          );
          const clamped = Math.min(Math.max(raw, minHeight), maxHeight);
          el.style.height = `${clamped}px`;
        } catch {
        }
      };
      let stopObserve = null;
      const attach = () => {
        update();
        try {
          const targetNode = el.contentDocument?.body || el.contentDocument?.documentElement;
          if (targetNode) {
            stopObserve = dom.observeResize(targetNode, update);
          }
        } catch {
        }
      };
      el.addEventListener("load", attach);
      if (el.contentDocument?.readyState === "complete") attach();
      return () => {
        el.removeEventListener("load", attach);
        if (stopObserve) stopObserve();
      };
    }
  };

  // src/core/libs.js
  var loadedScripts = /* @__PURE__ */ new Map();
  var loadedModules = /* @__PURE__ */ new Map();
  var LIB_PRESETS = {
    three: { type: "module", url: "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js" },
    chartjs: { type: "script", url: "https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js", globalName: "Chart" },
    confetti: { type: "script", url: "https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js", globalName: "confetti" },
    marked: { type: "script", url: "https://cdn.jsdelivr.net/npm/marked@15.0.0/marked.min.js", globalName: "marked" },
    terser: { type: "script", url: "https://cdn.jsdelivr.net/npm/terser@5.36.0/dist/bundle.min.js", globalName: "Terser" },
    beautify: { type: "script", url: "https://cdn.jsdelivr.net/npm/js-beautify@1.15.1/js/lib/beautify.min.js", globalName: "js_beautify" },
    obfuscator: { type: "script", url: "https://cdn.jsdelivr.net/npm/javascript-obfuscator@4.1.1/dist/index.browser.js", globalName: "JavaScriptObfuscator" }
  };
  function requireDocument() {
    if (typeof document === "undefined") {
      throw new Error("DOM script/style loading requires a browser environment.");
    }
  }
  var libs = {
    presets: LIB_PRESETS,
    register(name, config) {
      LIB_PRESETS[name] = config;
    },
    loadScript(url2, { globalName, integrity, crossOrigin = "anonymous" } = {}) {
      requireDocument();
      if (loadedScripts.has(url2)) return loadedScripts.get(url2);
      const p = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = url2;
        s.async = true;
        if (integrity) s.integrity = integrity;
        if (crossOrigin) s.crossOrigin = crossOrigin;
        s.onload = () => resolve(globalName ? globalThis[globalName] : true);
        s.onerror = () => {
          loadedScripts.delete(url2);
          reject(new Error(`Failed to load script: ${url2}`));
        };
        document.head.appendChild(s);
      });
      loadedScripts.set(url2, p);
      return p;
    },
    loadStyle(url2) {
      requireDocument();
      const key = `css:${url2}`;
      if (loadedScripts.has(key)) return loadedScripts.get(key);
      const p = new Promise((resolve, reject) => {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = url2;
        link.onload = () => resolve(link);
        link.onerror = () => {
          loadedScripts.delete(key);
          reject(new Error(`Failed to load stylesheet: ${url2}`));
        };
        document.head.appendChild(link);
      });
      loadedScripts.set(key, p);
      return p;
    },
    async loadModule(url2) {
      if (!loadedModules.has(url2)) {
        loadedModules.set(url2, import(
          /* @vite-ignore */
          url2
        ));
      }
      return loadedModules.get(url2);
    },
    /** Load an optional module relative to CONFIG.utilsBase */
    loadPlugin(relativePath) {
      const base = CONFIG.utilsBase.replace(/\/+$/, "");
      const clean = String(relativePath).replace(/^\/+/, "");
      return this.loadModule(`${base}/${clean}`);
    },
    load(nameOrUrl, options = {}) {
      const preset = LIB_PRESETS[nameOrUrl];
      if (preset) {
        return preset.type === "module" ? this.loadModule(preset.url) : this.loadScript(preset.url, { globalName: preset.globalName, ...options });
      }
      if (options.type === "module") return this.loadModule(nameOrUrl);
      if (options.type === "css" || /\.css(\?|$)/i.test(nameOrUrl)) return this.loadStyle(nameOrUrl);
      return this.loadScript(nameOrUrl, options);
    }
  };

  // src/core/index.js
  var core = {
    crypto,
    async: asyncUtils,
    asyncUtils,
    collection,
    logic,
    files,
    storage,
    cookies,
    idb,
    openDB,
    deleteDB,
    events,
    EventEmitter,
    createEventBus,
    input,
    dom,
    nav,
    text,
    encode,
    time,
    math,
    regex,
    PATTERNS,
    iframe,
    libs
  };

  // src/network/httpStatus.js
  var HTTP_STATUS = Object.freeze({
    // 1xx Informational
    CONTINUE: 100,
    SWITCHING_PROTOCOLS: 101,
    PROCESSING: 102,
    EARLY_HINTS: 103,
    // 2xx Success
    OK: 200,
    CREATED: 201,
    ACCEPTED: 202,
    NON_AUTHORITATIVE_INFORMATION: 203,
    NO_CONTENT: 204,
    RESET_CONTENT: 205,
    PARTIAL_CONTENT: 206,
    MULTI_STATUS: 207,
    // 3xx Redirection
    MULTIPLE_CHOICES: 300,
    MOVED_PERMANENTLY: 301,
    FOUND: 302,
    SEE_OTHER: 303,
    NOT_MODIFIED: 304,
    TEMPORARY_REDIRECT: 307,
    PERMANENT_REDIRECT: 308,
    // 4xx Client Error
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    PAYMENT_REQUIRED: 402,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    METHOD_NOT_ALLOWED: 405,
    NOT_ACCEPTABLE: 406,
    PROXY_AUTHENTICATION_REQUIRED: 407,
    REQUEST_TIMEOUT: 408,
    CONFLICT: 409,
    GONE: 410,
    LENGTH_REQUIRED: 411,
    PRECONDITION_FAILED: 412,
    PAYLOAD_TOO_LARGE: 413,
    URI_TOO_LONG: 414,
    UNSUPPORTED_MEDIA_TYPE: 415,
    RANGE_NOT_SATISFIABLE: 416,
    EXPECTATION_FAILED: 417,
    IM_A_TEAPOT: 418,
    UNPROCESSABLE_ENTITY: 422,
    LOCKED: 423,
    TOO_EARLY: 425,
    UPGRADE_REQUIRED: 426,
    PRECONDITION_REQUIRED: 428,
    TOO_MANY_REQUESTS: 429,
    REQUEST_HEADER_FIELDS_TOO_LARGE: 431,
    UNAVAILABLE_FOR_LEGAL_REASONS: 451,
    // 5xx Server Error
    INTERNAL_SERVER_ERROR: 500,
    NOT_IMPLEMENTED: 501,
    BAD_GATEWAY: 502,
    SERVICE_UNAVAILABLE: 503,
    GATEWAY_TIMEOUT: 504,
    HTTP_VERSION_NOT_SUPPORTED: 505,
    INSUFFICIENT_STORAGE: 507,
    LOOP_DETECTED: 508,
    NETWORK_AUTHENTICATION_REQUIRED: 511
  });
  var HTTP_STATUS_TEXT = Object.freeze(
    Object.fromEntries(
      Object.entries(HTTP_STATUS).map(([name, code]) => [
        code,
        name.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
      ])
    )
  );
  var RETRYABLE_CODES = /* @__PURE__ */ new Set([408, 425, 429, 500, 502, 503, 504]);
  var httpStatus = {
    CODES: HTTP_STATUS,
    TEXT: HTTP_STATUS_TEXT,
    isInformational: (code) => code >= 100 && code < 200,
    isSuccess: (code) => code >= 200 && code < 300,
    isRedirect: (code) => code >= 300 && code < 400,
    isClientError: (code) => code >= 400 && code < 500,
    isServerError: (code) => code >= 500 && code < 600,
    isError: (code) => code >= 400 && code < 600,
    isRetryable: (code) => RETRYABLE_CODES.has(Number(code)),
    getCategory(code) {
      const n = Number(code);
      if (n >= 100 && n < 200) return "informational";
      if (n >= 200 && n < 300) return "success";
      if (n >= 300 && n < 400) return "redirect";
      if (n >= 400 && n < 500) return "client_error";
      if (n >= 500 && n < 600) return "server_error";
      return "unknown";
    },
    describe(code) {
      const n = Number(code);
      return HTTP_STATUS_TEXT[n] || `Unknown Status (${n})`;
    }
  };

  // src/network/fetch.js
  var HttpError = class extends Error {
    constructor(message, { status, statusText, url: url2, response, data = null } = {}) {
      super(message);
      this.name = "HttpError";
      this.status = status;
      this.statusText = statusText;
      this.url = url2;
      this.response = response;
      this.data = data;
    }
  };
  function combineSignals(signalA, signalB) {
    if (!signalA) return signalB;
    if (!signalB) return signalA;
    if (typeof AbortSignal.any === "function") return AbortSignal.any([signalA, signalB]);
    const controller = new AbortController();
    const onAbort = () => controller.abort();
    if (signalA.aborted || signalB.aborted) {
      controller.abort();
      return controller.signal;
    }
    signalA.addEventListener("abort", onAbort, { once: true });
    signalB.addEventListener("abort", onAbort, { once: true });
    return controller.signal;
  }
  async function parseErrorBody(response) {
    try {
      const ct = response.headers.get("content-type") || "";
      const clone = response.clone();
      return ct.includes("application/json") ? await clone.json() : await clone.text();
    } catch {
      return null;
    }
  }
  var FetchBuilder = class {
    constructor(targetUrl, defaults = {}) {
      this._url = String(targetUrl);
      this._method = (defaults.method || "GET").toUpperCase();
      this._headers = new Headers(defaults.headers || {});
      this._query = { ...defaults.query || {} };
      this._body = defaults.body ?? void 0;
      this._timeout = defaults.timeout ?? 0;
      this._retries = defaults.retries ?? 0;
      this._retryOptions = {
        delay: defaults.retryDelay ?? 300,
        backoff: defaults.retryBackoff ?? 2,
        maxDelay: defaults.retryMaxDelay ?? 1e4,
        retryOn: defaults.retryOn ?? null
      };
      this._throwOnError = defaults.throwOnError ?? true;
      this._signal = defaults.signal ?? null;
      this._init = { ...defaults.init || {} };
      this._requestHooks = [...defaults.requestHooks || []];
      this._responseHooks = [...defaults.responseHooks || []];
      this._errorHooks = [...defaults.errorHooks || []];
    }
    method(m) {
      this._method = String(m).toUpperCase();
      return this;
    }
    get() {
      return this.method("GET");
    }
    post() {
      return this.method("POST");
    }
    put() {
      return this.method("PUT");
    }
    patch() {
      return this.method("PATCH");
    }
    delete() {
      return this.method("DELETE");
    }
    head() {
      return this.method("HEAD");
    }
    header(name, value) {
      if (value === null || value === void 0) this._headers.delete(name);
      else this._headers.set(name, String(value));
      return this;
    }
    headers(map = {}) {
      for (const [k, v] of Object.entries(map)) this.header(k, v);
      return this;
    }
    auth(token, scheme = "Bearer") {
      return this.header("Authorization", scheme ? `${scheme} ${token}` : token);
    }
    basicAuth(username, password) {
      const encoded = btoa(`${username}:${password}`);
      return this.header("Authorization", `Basic ${encoded}`);
    }
    param(key, value) {
      this._query[key] = value;
      return this;
    }
    query(params = {}) {
      Object.assign(this._query, params);
      return this;
    }
    json(data) {
      this._body = JSON.stringify(data);
      if (!this._headers.has("Content-Type")) {
        this._headers.set("Content-Type", "application/json");
      }
      return this;
    }
    form(data) {
      const params = new URLSearchParams();
      for (const [k, v] of Object.entries(data || {})) {
        if (v !== void 0 && v !== null) params.append(k, String(v));
      }
      this._body = params.toString();
      this._headers.set("Content-Type", "application/x-www-form-urlencoded;charset=UTF-8");
      return this;
    }
    formData(data) {
      if (data instanceof FormData) {
        this._body = data;
      } else {
        const fd = new FormData();
        for (const [k, v] of Object.entries(data || {})) {
          if (v !== void 0 && v !== null) fd.append(k, v);
        }
        this._body = fd;
      }
      this._headers.delete("Content-Type");
      return this;
    }
    body(raw, contentType) {
      this._body = raw;
      if (contentType) this._headers.set("Content-Type", contentType);
      return this;
    }
    timeout(ms) {
      this._timeout = Number(ms) || 0;
      return this;
    }
    retries(count, options = {}) {
      this._retries = Math.max(0, Number(count) || 0);
      Object.assign(this._retryOptions, options);
      return this;
    }
    throwOnError(flag = true) {
      this._throwOnError = Boolean(flag);
      return this;
    }
    credentials(mode) {
      return this.option("credentials", mode);
    }
    mode(mode) {
      return this.option("mode", mode);
    }
    cache(mode) {
      return this.option("cache", mode);
    }
    redirect(mode) {
      return this.option("redirect", mode);
    }
    signal(abortSignal) {
      this._signal = abortSignal;
      return this;
    }
    option(key, value) {
      this._init[key] = value;
      return this;
    }
    options(obj = {}) {
      Object.assign(this._init, obj);
      return this;
    }
    onRequest(fn) {
      this._requestHooks.push(fn);
      return this;
    }
    onResponse(fn) {
      this._responseHooks.push(fn);
      return this;
    }
    onError(fn) {
      this._errorHooks.push(fn);
      return this;
    }
    build() {
      const finalUrl = Object.keys(this._query).length ? url.setParams(this._url, this._query) : this._url;
      const init = {
        ...this._init,
        method: this._method,
        headers: new Headers(this._headers)
      };
      if (this._body !== void 0 && this._method !== "GET" && this._method !== "HEAD") {
        init.body = this._body;
      }
      return { url: finalUrl, init };
    }
    async send() {
      let ctx = this.build();
      for (const hook of this._requestHooks) {
        const next = await hook(ctx);
        if (next && typeof next === "object") ctx = next;
      }
      const executeAttempt = async () => {
        let controller = null;
        let timer = null;
        const init = { ...ctx.init };
        if (this._timeout > 0) {
          controller = new AbortController();
          timer = setTimeout(() => controller.abort(new Error(`Request timed out after ${this._timeout}ms`)), this._timeout);
          init.signal = combineSignals(this._signal, controller.signal);
        } else if (this._signal) {
          init.signal = this._signal;
        }
        try {
          let response = await fetch(ctx.url, init);
          for (const hook of this._responseHooks) {
            const next = await hook(response, ctx);
            if (next instanceof Response) response = next;
          }
          if (!response.ok && this._throwOnError) {
            const data = await parseErrorBody(response);
            throw new HttpError(
              `HTTP ${response.status} ${response.statusText || httpStatus.describe(response.status)}`,
              {
                status: response.status,
                statusText: response.statusText,
                url: response.url || ctx.url,
                response,
                data
              }
            );
          }
          return response;
        } finally {
          if (timer) clearTimeout(timer);
        }
      };
      const shouldRetry = (err, attempt) => {
        if (this._signal?.aborted) return false;
        if (typeof this._retryOptions.retryOn === "function") {
          return Boolean(this._retryOptions.retryOn(err, attempt));
        }
        if (err instanceof HttpError) return httpStatus.isRetryable(err.status);
        return true;
      };
      try {
        return await asyncUtils.retry(executeAttempt, {
          attempts: this._retries + 1,
          delay: this._retryOptions.delay,
          backoff: this._retryOptions.backoff,
          maxDelay: this._retryOptions.maxDelay,
          shouldRetry
        });
      } catch (err) {
        for (const hook of this._errorHooks) await hook(err, ctx);
        throw err;
      }
    }
    asResponse() {
      return this.send();
    }
    async asJson() {
      const res = await this.send();
      if (res.status === 204) return null;
      return res.json();
    }
    async asText() {
      const res = await this.send();
      return res.text();
    }
    async asBlob() {
      const res = await this.send();
      return res.blob();
    }
    async asArrayBuffer() {
      const res = await this.send();
      return res.arrayBuffer();
    }
  };
  function fetchBuilder(targetUrl, defaults) {
    return new FetchBuilder(targetUrl, defaults);
  }
  function createHttpClient(config = {}) {
    const {
      baseURL = "",
      headers = {},
      timeout = 0,
      retries = 0,
      retryDelay = 300,
      retryBackoff = 2,
      throwOnError = true,
      init = {}
    } = config;
    const requestHooks = [...config.requestHooks || []];
    const responseHooks = [...config.responseHooks || []];
    const errorHooks = [...config.errorHooks || []];
    function resolveUrl(path) {
      if (!baseURL || /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(String(path))) return String(path);
      return url.join(baseURL, path);
    }
    function builder(path, overrides = {}) {
      return new FetchBuilder(resolveUrl(path), {
        headers: { ...headers, ...overrides.headers || {} },
        timeout: overrides.timeout ?? timeout,
        retries: overrides.retries ?? retries,
        retryDelay: overrides.retryDelay ?? retryDelay,
        retryBackoff: overrides.retryBackoff ?? retryBackoff,
        throwOnError: overrides.throwOnError ?? throwOnError,
        init: { ...init, ...overrides.init || {} },
        requestHooks,
        responseHooks,
        errorHooks
      });
    }
    async function request2(path, options = {}) {
      const {
        method = "GET",
        query,
        body,
        json,
        form,
        parse = "json",
        signal,
        ...rest
      } = options;
      const b = builder(path, rest).method(method);
      if (query) b.query(query);
      if (signal) b.signal(signal);
      if (json !== void 0) b.json(json);
      else if (form !== void 0) b.form(form);
      else if (body !== void 0) {
        if (isPlainObject(body)) b.json(body);
        else b.body(body);
      }
      if (parse === "response") return b.asResponse();
      if (parse === "text") return b.asText();
      if (parse === "blob") return b.asBlob();
      if (parse === "arrayBuffer") return b.asArrayBuffer();
      return b.asJson();
    }
    return {
      builder,
      request: request2,
      get: (path, options = {}) => request2(path, { ...options, method: "GET" }),
      head: (path, options = {}) => request2(path, { ...options, method: "HEAD", parse: "response" }),
      delete: (path, options = {}) => request2(path, { ...options, method: "DELETE" }),
      post: (path, body, options = {}) => request2(path, { ...options, method: "POST", body }),
      put: (path, body, options = {}) => request2(path, { ...options, method: "PUT", body }),
      patch: (path, body, options = {}) => request2(path, { ...options, method: "PATCH", body }),
      useRequest(fn) {
        requestHooks.push(fn);
        return () => {
          const idx = requestHooks.indexOf(fn);
          if (idx >= 0) requestHooks.splice(idx, 1);
        };
      },
      useResponse(fn) {
        responseHooks.push(fn);
        return () => {
          const idx = responseHooks.indexOf(fn);
          if (idx >= 0) responseHooks.splice(idx, 1);
        };
      },
      useError(fn) {
        errorHooks.push(fn);
        return () => {
          const idx = errorHooks.indexOf(fn);
          if (idx >= 0) errorHooks.splice(idx, 1);
        };
      }
    };
  }
  async function request(targetUrl, options = {}) {
    return createHttpClient().request(targetUrl, options);
  }
  async function fetchJson(targetUrl, options = {}) {
    return createHttpClient().request(targetUrl, { ...options, parse: "json" });
  }

  // src/network/interceptor.js
  function createMockResponse(body = "", { status = 200, statusText = "OK", headers = {} } = {}) {
    const hdrs = new Headers(headers);
    let payload = body;
    if (isPlainObject(body) || Array.isArray(body)) {
      payload = JSON.stringify(body);
      if (!hdrs.has("Content-Type")) hdrs.set("Content-Type", "application/json");
    }
    return new Response(payload, { status, statusText, headers: hdrs });
  }
  function matchesRule(rule, ctx) {
    if (rule.method) {
      const allowed = Array.isArray(rule.method) ? rule.method.map((m) => m.toUpperCase()) : [String(rule.method).toUpperCase()];
      if (!allowed.includes(ctx.method)) return false;
    }
    if (!rule.url) return true;
    if (typeof rule.url === "function") return Boolean(rule.url(ctx.url, ctx));
    if (rule.url instanceof RegExp) return rule.url.test(ctx.url);
    return ctx.url.includes(String(rule.url));
  }
  function createNetworkInterceptor({
    fetch: interceptFetch = true,
    xhr: interceptXhr = false,
    target = globalThis
  } = {}) {
    const rules = [];
    let enabled = false;
    let originalFetch = null;
    let originalXhrOpen = null;
    let originalXhrSend = null;
    let originalXhrSetHeader = null;
    function addRule(rule) {
      rules.push(rule);
      return () => {
        const idx = rules.indexOf(rule);
        if (idx >= 0) rules.splice(idx, 1);
      };
    }
    function enable() {
      if (enabled) return api;
      enabled = true;
      if (interceptFetch && typeof target.fetch === "function") {
        originalFetch = target.fetch.bind(target);
        target.fetch = async (input2, init = {}) => {
          const isReq = typeof Request !== "undefined" && input2 instanceof Request;
          let ctx = {
            type: "fetch",
            url: isReq ? input2.url : String(input2),
            method: (init.method || (isReq ? input2.method : "GET")).toUpperCase(),
            init: { ...init },
            input: input2
          };
          const matched = rules.filter((r) => matchesRule(r, ctx));
          for (const rule of matched) {
            if (typeof rule.before === "function") {
              const res = await rule.before(ctx);
              if (res instanceof Response) return res;
              if (res && typeof res === "object" && "url" in res) ctx = res;
            }
          }
          try {
            const fetchArg = isReq && ctx.url === input2.url ? input2 : ctx.url;
            let response = await originalFetch(fetchArg, ctx.init);
            for (const rule of matched) {
              if (typeof rule.after === "function") {
                const next = await rule.after(response, ctx);
                if (next instanceof Response) response = next;
              }
            }
            return response;
          } catch (err) {
            for (const rule of matched) {
              if (typeof rule.onError === "function") await rule.onError(err, ctx);
            }
            throw err;
          }
        };
      }
      if (interceptXhr && typeof target.XMLHttpRequest === "function") {
        const proto = target.XMLHttpRequest.prototype;
        originalXhrOpen = proto.open;
        originalXhrSend = proto.send;
        originalXhrSetHeader = proto.setRequestHeader;
        proto.open = function(method, url2, ...rest) {
          this.__interceptorCtx = {
            type: "xhr",
            method: String(method).toUpperCase(),
            url: String(url2),
            headers: {},
            body: null
          };
          return originalXhrOpen.call(this, method, url2, ...rest);
        };
        proto.setRequestHeader = function(name, value) {
          if (this.__interceptorCtx) this.__interceptorCtx.headers[name] = value;
          return originalXhrSetHeader.call(this, name, value);
        };
        proto.send = function(body = null) {
          const ctx = this.__interceptorCtx;
          if (!ctx) return originalXhrSend.call(this, body);
          ctx.body = body;
          const matched = rules.filter((r) => matchesRule(r, ctx));
          for (const rule of matched) {
            if (typeof rule.before === "function") rule.before(ctx);
          }
          if (matched.some((r) => typeof r.after === "function")) {
            this.addEventListener("loadend", () => {
              for (const rule of matched) {
                if (typeof rule.after === "function") rule.after(this, ctx);
              }
            });
          }
          return originalXhrSend.call(this, ctx.body);
        };
      }
      return api;
    }
    function disable() {
      if (!enabled) return api;
      enabled = false;
      if (originalFetch) {
        target.fetch = originalFetch;
        originalFetch = null;
      }
      if (originalXhrOpen && typeof target.XMLHttpRequest === "function") {
        const proto = target.XMLHttpRequest.prototype;
        proto.open = originalXhrOpen;
        proto.send = originalXhrSend;
        proto.setRequestHeader = originalXhrSetHeader;
        originalXhrOpen = null;
        originalXhrSend = null;
        originalXhrSetHeader = null;
      }
      return api;
    }
    const api = {
      addRule,
      onRequest(url2, before, method) {
        return addRule({ url: url2, method, before });
      },
      onResponse(url2, after, method) {
        return addRule({ url: url2, method, after });
      },
      mock(url2, responseOrFactory, { method, status = 200, headers = {} } = {}) {
        return addRule({
          url: url2,
          method,
          before: async (ctx) => {
            const result = typeof responseOrFactory === "function" ? await responseOrFactory(ctx) : responseOrFactory;
            return result instanceof Response ? result : createMockResponse(result, { status, headers });
          }
        });
      },
      enable,
      disable,
      restore: disable,
      clear() {
        rules.length = 0;
        return api;
      },
      isEnabled: () => enabled
    };
    return api;
  }

  // src/network/index.js
  var network = {
    HTTP_STATUS,
    HTTP_STATUS_TEXT,
    httpStatus,
    url,
    HttpError,
    FetchBuilder,
    fetchBuilder,
    createHttpClient,
    request,
    fetchJson,
    createNetworkInterceptor,
    createMockResponse
  };

  // src/obfuscation/index.js
  var obfuscation_exports = {};
  __export(obfuscation_exports, {
    beautify: () => beautify,
    fullUrlEncode: () => fullUrlEncode,
    minify: () => minify,
    obfuscateBase64: () => obfuscateBase64,
    obfuscatePro: () => obfuscatePro,
    obfuscateUrl: () => obfuscateUrl,
    obfuscation: () => obfuscation
  });

  // src/obfuscation/light.js
  function fullUrlEncode(sourceCode) {
    return Array.from(toBytes(sourceCode), (b) => "%" + b.toString(16).padStart(2, "0").toUpperCase()).join("");
  }
  function obfuscateUrl(sourceCode, { runner = "Function" } = {}) {
    const encoded = fullUrlEncode(sourceCode);
    return runner === "eval" ? `eval(decodeURIComponent("${encoded}"));` : `new Function(decodeURIComponent("${encoded}"))();`;
  }
  function obfuscateBase64(sourceCode) {
    const b64 = bytesToBase64(toBytes(sourceCode));
    return `new Function(new TextDecoder().decode(Uint8Array.from(atob("${b64}"),c=>c.charCodeAt(0))))();`;
  }
  async function minify(code, { lang = "js", full = false, terserOptions = {} } = {}) {
    const src = String(code);
    if (lang === "css") {
      return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*([{}:;,>~+])\s*/g, "$1").replace(/;}/g, "}").replace(/\s+/g, " ").trim();
    }
    if (lang === "html") {
      return src.replace(/<!--[\s\S]*?-->/g, "").replace(/>\s+</g, "><").replace(/\s{2,}/g, " ").trim();
    }
    if (full) {
      const Terser = await libs.load("terser");
      const out = await Terser.minify(src, terserOptions);
      return out.code;
    }
    return src.replace(/^\s+|\s+$/gm, "").replace(/\n{2,}/g, "\n");
  }

  // src/obfuscation/pro.js
  async function obfuscatePro(code, options = { compact: true, stringArray: true }) {
    const Obf = await libs.load("obfuscator");
    return Obf.obfuscate(String(code), options).getObfuscatedCode();
  }
  async function beautify(code, options = { indent_size: 2 }) {
    const beautifier = await libs.load("beautify");
    return beautifier(String(code), options);
  }

  // src/obfuscation/index.js
  var obfuscation = {
    fullUrlEncode,
    obfuscateUrl,
    obfuscateBase64,
    obfuscatePro,
    minify,
    beautify
  };

  // src/deobfuscation/index.js
  var deobfuscation_exports = {};
  __export(deobfuscation_exports, {
    configure: () => configure,
    connectWorker: () => connectWorker,
    deobfuscate: () => deobfuscate,
    deobfuscation: () => deobfuscation,
    terminateWorker: () => disposeDefaultWorker
  });

  // src/deobfuscation/worker.js
  function isCrossOrigin(url2) {
    try {
      const base = globalThis.location?.href;
      if (!base) return /^https?:\/\//i.test(url2);
      return new URL(url2, base).origin !== globalThis.location.origin;
    } catch {
      return false;
    }
  }
  function connectWorker(workerUrl, { type = "module", timeout = CONFIG.workerTimeout } = {}) {
    let worker = null;
    let blobUrl = null;
    let ready = null;
    let queue = Promise.resolve();
    const spawn = async () => {
      if (worker) return worker;
      let targetUrl = workerUrl;
      if (isCrossOrigin(workerUrl)) {
        if (!blobUrl) {
          const res = await globalThis.fetch(workerUrl);
          if (!res.ok) throw new Error(`Worker fetch failed (${res.status}): ${workerUrl}`);
          const src = await res.text();
          blobUrl = URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
        }
        targetUrl = blobUrl;
      }
      worker = new Worker(targetUrl, { type });
      return worker;
    };
    const reset = () => {
      if (worker) worker.terminate();
      worker = null;
      ready = null;
    };
    return {
      run(payload, { runTimeout = timeout } = {}) {
        const job = queue.then(async () => {
          if (!ready) ready = spawn();
          const w = await ready;
          return new Promise((resolve, reject) => {
            const timer = runTimeout > 0 ? setTimeout(() => {
              reset();
              reject(new Error(`Deobfuscator worker timed out (${runTimeout}ms)`));
            }, runTimeout) : null;
            const done = (fn, val) => {
              clearTimeout(timer);
              w.removeEventListener("message", onMsg);
              w.removeEventListener("error", onErr);
              fn(val);
            };
            const onMsg = (e) => done(resolve, e.data);
            const onErr = (e) => {
              reset();
              done(reject, new Error(e?.message || "Deobfuscator worker error"));
            };
            w.addEventListener("message", onMsg);
            w.addEventListener("error", onErr);
            w.postMessage(payload);
          });
        });
        queue = job.catch(() => {
        });
        return job;
      },
      terminate() {
        reset();
        if (blobUrl) {
          URL.revokeObjectURL(blobUrl);
          blobUrl = null;
        }
      }
    };
  }

  // src/deobfuscation/index.js
  var defaultWorker = null;
  function disposeDefaultWorker() {
    if (defaultWorker) {
      defaultWorker.terminate();
      defaultWorker = null;
    }
  }
  onConfigChange((next, prev) => {
    if (next.workerUrl !== prev.workerUrl || next.workerTimeout !== prev.workerTimeout) {
      disposeDefaultWorker();
    }
  });
  function configure(overrides = {}) {
    const mapped = {};
    if ("unpackersUrl" in overrides) mapped.unpackersUrl = overrides.unpackersUrl;
    if ("workerUrl" in overrides) mapped.workerUrl = overrides.workerUrl;
    if ("timeout" in overrides) mapped.workerTimeout = overrides.timeout;
    if ("workerTimeout" in overrides) mapped.workerTimeout = overrides.workerTimeout;
    return updateConfig(mapped);
  }
  async function deobfuscate(source, {
    rename = false,
    deep = true,
    useUnpackers = true,
    skip = [],
    format = false,
    timeout = CONFIG.workerTimeout
  } = {}) {
    let current = String(source);
    let staticLayers = [];
    if (useUnpackers && CONFIG.unpackersUrl) {
      const mod = await libs.loadModule(CONFIG.unpackersUrl);
      const fast = mod.deobfuscate(current, { skip });
      current = fast.code;
      staticLayers = fast.layers || [];
      if (!deep) {
        if (format) current = await beautify(current);
        return { code: current, staticLayers, engine: "unpackers" };
      }
    }
    if (!defaultWorker) {
      defaultWorker = connectWorker(CONFIG.workerUrl, { timeout });
    }
    const msg = await defaultWorker.run(
      { code: current, options: { rename } },
      { runTimeout: timeout }
    );
    if (!msg || !msg.ok) {
      throw new Error(msg?.error || "Unspooler failed to deobfuscate input.");
    }
    let code = msg.result.code;
    if (format) code = await beautify(code);
    return {
      ...msg.result,
      code,
      staticLayers,
      engine: "unspooler"
    };
  }
  var deobfuscation = {
    configure,
    connectWorker,
    deobfuscate,
    terminateWorker: disposeDefaultWorker
  };

  // src/index.js
  var obfuscation2 = obfuscation ?? obfuscation_exports;
  var deobfuscation2 = deobfuscation ?? deobfuscation_exports;
  var Utils = {
    version: "3.0.0",
    CONFIG,
    updateConfig,
    onConfigChange,
    core,
    crypto,
    async: asyncUtils,
    asyncUtils,
    collection,
    logic,
    files,
    storage,
    cookies,
    idb,
    openDB,
    deleteDB,
    events,
    EventEmitter,
    createEventBus,
    input,
    dom,
    nav,
    text,
    encode,
    time,
    math,
    regex,
    PATTERNS,
    iframe,
    libs,
    hashing,
    hash,
    digest,
    sha256,
    sha512,
    hmac,
    compare,
    compareHash,
    verify,
    network,
    HTTP_STATUS,
    HTTP_STATUS_TEXT,
    httpStatus,
    url,
    HttpError,
    FetchBuilder,
    fetchBuilder,
    createHttpClient,
    request,
    fetchJson,
    createNetworkInterceptor,
    createMockResponse,
    obfuscation: obfuscation2,
    deobfuscation: deobfuscation2
  };
  var index_default = Utils;
  return __toCommonJS(index_exports);
})();
return __UtilsBundle.default || __UtilsBundle;
});
