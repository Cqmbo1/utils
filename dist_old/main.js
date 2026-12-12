(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // src/internal.js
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
  function toBytes(input) {
    if (input instanceof Uint8Array) return input;
    if (input instanceof ArrayBuffer) return new Uint8Array(input);
    if (ArrayBuffer.isView(input)) {
      return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
    }
    return new TextEncoder().encode(String(input));
  }
  function bytesToHex(bytes) {
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  function bytesToBase64(bytes) {
    let bin = "";
    const chunk = 32768;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }
  var CONFIG, configListeners;
  var init_internal = __esm({
    "src/internal.js"() {
      CONFIG = {
        utilsBase: "https://cdn.jsdelivr.net/gh/Cqmbo1/utils@main",
        deobfBase: "https://cdn.jsdelivr.net/gh/Cqmbo1/deobfuscate@main",
        unpackersUrl: "https://cdn.jsdelivr.net/gh/Cqmbo1/deobfuscate@main/unpackers.min.mjs",
        workerUrl: "https://cdn.jsdelivr.net/gh/Cqmbo1/deobfuscate@main/unspooler-worker.js",
        workerTimeout: 3e4
      };
      configListeners = /* @__PURE__ */ new Set();
    }
  });

  // src/network/fetch.js
  async function fetchRequest(url, {
    method = "GET",
    headers = {},
    params,
    body,
    timeout = 15e3,
    retries = 0,
    retryDelay = 400,
    responseType = "auto",
    // 'auto' | 'json' | 'text' | 'blob' | 'arrayBuffer' | 'raw'
    ...rest
  } = {}) {
    let target = String(url);
    if (params && typeof params === "object") {
      const u = new URL(target, globalThis.location?.href || "http://localhost");
      for (const [k, v] of Object.entries(params)) {
        if (v !== void 0 && v !== null) u.searchParams.set(k, String(v));
      }
      target = u.toString();
    }
    const finalHeaders = { ...headers };
    let finalBody = body;
    const isRawBody = body == null || typeof body === "string" || body instanceof FormData || body instanceof Blob || body instanceof URLSearchParams || body instanceof ArrayBuffer || ArrayBuffer.isView(body);
    if (!isRawBody && typeof body === "object") {
      finalBody = JSON.stringify(body);
      if (!Object.keys(finalHeaders).some((k) => k.toLowerCase() === "content-type")) {
        finalHeaders["Content-Type"] = "application/json";
      }
    }
    let lastErr;
    for (let attempt = 0; attempt <= retries; attempt++) {
      const controller = new AbortController();
      const timer = timeout > 0 ? setTimeout(() => controller.abort(), timeout) : null;
      try {
        const res = await globalThis.fetch(target, {
          method,
          headers: finalHeaders,
          body: finalBody,
          signal: controller.signal,
          ...rest
        });
        clearTimeout(timer);
        if (!res.ok) {
          const err = new Error(`HTTP ${res.status} ${res.statusText}`);
          err.status = res.status;
          err.response = res;
          throw err;
        }
        if (responseType === "raw") return res;
        if (responseType === "json") return res.json();
        if (responseType === "text") return res.text();
        if (responseType === "blob") return res.blob();
        if (responseType === "arrayBuffer") return res.arrayBuffer();
        const ct = res.headers.get("content-type") || "";
        return ct.includes("application/json") ? res.json() : res.text();
      } catch (err) {
        clearTimeout(timer);
        lastErr = err;
        if (attempt < retries) {
          await new Promise((r) => setTimeout(r, retryDelay * Math.pow(2, attempt)));
        }
      }
    }
    throw lastErr;
  }
  var init_fetch = __esm({
    "src/network/fetch.js"() {
    }
  });

  // src/network/interceptor.js
  function install() {
    if (origFetch) return;
    if (typeof globalThis.fetch === "function") {
      origFetch = globalThis.fetch;
      globalThis.fetch = async function interceptedFetch(input, init = {}) {
        let ctx = {
          type: "fetch",
          url: typeof input === "string" ? input : input?.url || String(input),
          input,
          init: { ...init },
          startedAt: performance.now()
        };
        for (const h of hooks) {
          if (h.onRequest) {
            const updated = await h.onRequest(ctx);
            if (updated === false) {
              throw new Error(`Request blocked by interceptor: ${ctx.url}`);
            }
            if (updated && typeof updated === "object") {
              ctx = { ...ctx, ...updated };
            }
          }
        }
        try {
          const target = ctx.input !== input ? ctx.input : ctx.url;
          let response = await origFetch.call(globalThis, target, ctx.init);
          ctx.durationMs = Math.round(performance.now() - ctx.startedAt);
          ctx.response = response;
          for (const h of hooks) {
            if (h.onResponse) {
              const replaced = await h.onResponse(ctx);
              if (replaced instanceof Response) {
                response = replaced;
                ctx.response = response;
              }
            }
          }
          return response;
        } catch (err) {
          for (const h of hooks) {
            if (h.onError) await h.onError(err, ctx);
          }
          throw err;
        }
      };
    }
    if (typeof globalThis.XMLHttpRequest === "function") {
      const proto = globalThis.XMLHttpRequest.prototype;
      origXhrOpen = proto.open;
      origXhrSend = proto.send;
      proto.open = function(method, url, ...rest) {
        this.__utilsCtx = { type: "xhr", method, url: String(url) };
        return origXhrOpen.call(this, method, url, ...rest);
      };
      proto.send = function(body) {
        const ctx = this.__utilsCtx || { type: "xhr" };
        ctx.body = body;
        ctx.startedAt = performance.now();
        ctx.xhr = this;
        for (const h of hooks) {
          if (h.onRequest) {
            const res = h.onRequest(ctx);
            if (res === false) return;
          }
        }
        this.addEventListener("loadend", () => {
          ctx.durationMs = Math.round(performance.now() - ctx.startedAt);
          ctx.status = this.status;
          for (const h of hooks) {
            if (h.onResponse) h.onResponse(ctx);
          }
        });
        return origXhrSend.call(this, ctx.body);
      };
    }
  }
  function restoreIfEmpty() {
    if (hooks.size > 0) return;
    if (origFetch) {
      globalThis.fetch = origFetch;
      origFetch = null;
    }
    if (origXhrOpen && typeof globalThis.XMLHttpRequest === "function") {
      const proto = globalThis.XMLHttpRequest.prototype;
      proto.open = origXhrOpen;
      proto.send = origXhrSend;
      origXhrOpen = null;
      origXhrSend = null;
    }
  }
  var hooks, origFetch, origXhrOpen, origXhrSend, interceptor;
  var init_interceptor = __esm({
    "src/network/interceptor.js"() {
      hooks = /* @__PURE__ */ new Set();
      origFetch = null;
      origXhrOpen = null;
      origXhrSend = null;
      interceptor = {
        /** Register { onRequest, onResponse, onError }. Returns { remove() }. */
        add(hook) {
          install();
          hooks.add(hook);
          return {
            remove() {
              hooks.delete(hook);
              restoreIfEmpty();
            }
          };
        },
        clear() {
          hooks.clear();
          restoreIfEmpty();
        }
      };
    }
  });

  // src/network/index.js
  var network;
  var init_network = __esm({
    "src/network/index.js"() {
      init_fetch();
      init_interceptor();
      network = { fetch: fetchRequest, interceptor };
    }
  });

  // src/hashing/sha256.js
  async function digest(input, algorithm = "SHA-256") {
    if (!globalThis.crypto?.subtle) {
      throw new Error("Web Crypto API (crypto.subtle) requires HTTPS or localhost.");
    }
    const hashBuf = await globalThis.crypto.subtle.digest(algorithm, toBytes(input));
    return bytesToHex(new Uint8Array(hashBuf));
  }
  var sha256, sha512;
  var init_sha256 = __esm({
    "src/hashing/sha256.js"() {
      init_internal();
      sha256 = (input) => digest(input, "SHA-256");
      sha512 = (input) => digest(input, "SHA-512");
    }
  });

  // src/hashing/compare.js
  function compare(hashA, hashB, { ignoreCase = true } = {}) {
    let a = String(hashA ?? "").trim();
    let b = String(hashB ?? "").trim();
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
  async function verify(input, expectedHash, algorithm = "SHA-256") {
    const actual = await digest(input, algorithm);
    return compare(actual, expectedHash);
  }
  var init_compare = __esm({
    "src/hashing/compare.js"() {
      init_sha256();
    }
  });

  // src/hashing/index.js
  var hashing;
  var init_hashing = __esm({
    "src/hashing/index.js"() {
      init_sha256();
      init_compare();
      hashing = { digest, sha256, sha512, compare, verify };
    }
  });

  // src/core/libs.js
  function requireDocument() {
    if (typeof document === "undefined") {
      throw new Error("DOM script/style loading requires a browser environment.");
    }
  }
  var loadedScripts, loadedModules, LIB_PRESETS, libs;
  var init_libs = __esm({
    "src/core/libs.js"() {
      init_internal();
      loadedScripts = /* @__PURE__ */ new Map();
      loadedModules = /* @__PURE__ */ new Map();
      LIB_PRESETS = {
        three: { type: "module", url: "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js" },
        chartjs: { type: "script", url: "https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js", globalName: "Chart" },
        confetti: { type: "script", url: "https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js", globalName: "confetti" },
        marked: { type: "script", url: "https://cdn.jsdelivr.net/npm/marked@15.0.0/marked.min.js", globalName: "marked" },
        terser: { type: "script", url: "https://cdn.jsdelivr.net/npm/terser@5.36.0/dist/bundle.min.js", globalName: "Terser" },
        beautify: { type: "script", url: "https://cdn.jsdelivr.net/npm/js-beautify@1.15.1/js/lib/beautify.min.js", globalName: "js_beautify" },
        obfuscator: { type: "script", url: "https://cdn.jsdelivr.net/npm/javascript-obfuscator@4.1.1/dist/index.browser.js", globalName: "JavaScriptObfuscator" }
      };
      libs = {
        presets: LIB_PRESETS,
        register(name, config2) {
          LIB_PRESETS[name] = config2;
        },
        loadScript(url, { globalName, integrity, crossOrigin = "anonymous" } = {}) {
          requireDocument();
          if (loadedScripts.has(url)) return loadedScripts.get(url);
          const p = new Promise((resolve, reject) => {
            const s = document.createElement("script");
            s.src = url;
            s.async = true;
            if (integrity) s.integrity = integrity;
            if (crossOrigin) s.crossOrigin = crossOrigin;
            s.onload = () => resolve(globalName ? globalThis[globalName] : true);
            s.onerror = () => {
              loadedScripts.delete(url);
              reject(new Error(`Failed to load script: ${url}`));
            };
            document.head.appendChild(s);
          });
          loadedScripts.set(url, p);
          return p;
        },
        loadStyle(url) {
          requireDocument();
          const key = `css:${url}`;
          if (loadedScripts.has(key)) return loadedScripts.get(key);
          const p = new Promise((resolve, reject) => {
            const link = document.createElement("link");
            link.rel = "stylesheet";
            link.href = url;
            link.onload = () => resolve(link);
            link.onerror = () => {
              loadedScripts.delete(key);
              reject(new Error(`Failed to load stylesheet: ${url}`));
            };
            document.head.appendChild(link);
          });
          loadedScripts.set(key, p);
          return p;
        },
        async loadModule(url) {
          if (!loadedModules.has(url)) {
            loadedModules.set(url, import(
              /* @vite-ignore */
              url
            ));
          }
          return loadedModules.get(url);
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
    }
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
  async function minify(code2, { lang = "js", full = false, terserOptions = {} } = {}) {
    const src = String(code2);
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
  var init_light = __esm({
    "src/obfuscation/light.js"() {
      init_internal();
      init_libs();
    }
  });

  // src/obfuscation/pro.js
  async function obfuscatePro(code2, options = { compact: true, stringArray: true }) {
    const Obf = await libs.load("obfuscator");
    return Obf.obfuscate(String(code2), options).getObfuscatedCode();
  }
  async function beautify(code2, options = { indent_size: 2 }) {
    const beautifier = await libs.load("beautify");
    return beautifier(String(code2), options);
  }
  var init_pro = __esm({
    "src/obfuscation/pro.js"() {
      init_libs();
    }
  });

  // src/obfuscation/index.js
  var obfuscation;
  var init_obfuscation = __esm({
    "src/obfuscation/index.js"() {
      init_light();
      init_pro();
      obfuscation = {
        fullUrlEncode,
        obfuscateUrl,
        obfuscateBase64,
        obfuscatePro,
        minify,
        beautify
      };
    }
  });

  // src/deobfuscation/worker.js
  function isCrossOrigin(url) {
    try {
      const base = globalThis.location?.href;
      if (!base) return /^https?:\/\//i.test(url);
      return new URL(url, base).origin !== globalThis.location.origin;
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
  var init_worker = __esm({
    "src/deobfuscation/worker.js"() {
      init_internal();
    }
  });

  // src/deobfuscation/index.js
  function disposeDefaultWorker() {
    if (defaultWorker) {
      defaultWorker.terminate();
      defaultWorker = null;
    }
  }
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
    let code2 = msg.result.code;
    if (format) code2 = await beautify(code2);
    return {
      ...msg.result,
      code: code2,
      staticLayers,
      engine: "unspooler"
    };
  }
  var defaultWorker, deobfuscation;
  var init_deobfuscation = __esm({
    "src/deobfuscation/index.js"() {
      init_internal();
      init_libs();
      init_pro();
      init_worker();
      defaultWorker = null;
      onConfigChange((next, prev) => {
        if (next.workerUrl !== prev.workerUrl || next.workerTimeout !== prev.workerTimeout) {
          disposeDefaultWorker();
        }
      });
      deobfuscation = {
        configure,
        connectWorker,
        deobfuscate,
        terminateWorker: disposeDefaultWorker
      };
    }
  });

  // src/index.js
  var version, config, code, Utils, src_default;
  var init_src = __esm({
    "src/index.js"() {
      init_internal();
      init_network();
      init_hashing();
      init_libs();
      init_obfuscation();
      init_deobfuscation();
      version = "3.0.0";
      config = (overrides) => overrides ? updateConfig(overrides) : { ...CONFIG };
      code = {
        ...obfuscation,
        ...deobfuscation
      };
      Utils = {
        version,
        config,
        network,
        hashing,
        libs,
        obfuscation,
        deobfuscation,
        code
      };
      src_default = Utils;
    }
  });

  // <stdin>
  var require_stdin = __commonJS({
    "<stdin>"(exports, module) {
      init_src();
      if (typeof module === "object" && module.exports) {
        module.exports = src_default;
      } else {
        globalThis.Utils = src_default;
      }
    }
  });
  require_stdin();
})();
