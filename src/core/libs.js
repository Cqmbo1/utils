import { CONFIG } from '../internal.js';

const loadedScripts = new Map();
const loadedModules = new Map();

export const LIB_PRESETS = {
  three:      { type: 'module', url: 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js' },
  chartjs:    { type: 'script', url: 'https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js', globalName: 'Chart' },
  confetti:   { type: 'script', url: 'https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js', globalName: 'confetti' },
  marked:     { type: 'script', url: 'https://cdn.jsdelivr.net/npm/marked@15.0.0/marked.min.js', globalName: 'marked' },
  terser:     { type: 'script', url: 'https://cdn.jsdelivr.net/npm/terser@5.36.0/dist/bundle.min.js', globalName: 'Terser' },
  beautify:   { type: 'script', url: 'https://cdn.jsdelivr.net/npm/js-beautify@1.15.1/js/lib/beautify.min.js', globalName: 'js_beautify' },
  obfuscator: { type: 'script', url: 'https://cdn.jsdelivr.net/npm/javascript-obfuscator@4.1.1/dist/index.browser.js', globalName: 'JavaScriptObfuscator' },
};

function requireDocument() {
  if (typeof document === 'undefined') {
    throw new Error('DOM script/style loading requires a browser environment.');
  }
}

export const libs = {
  presets: LIB_PRESETS,

  register(name, config) {
    LIB_PRESETS[name] = config;
  },

  loadScript(url, { globalName, integrity, crossOrigin = 'anonymous' } = {}) {
    requireDocument();
    if (loadedScripts.has(url)) return loadedScripts.get(url);

    const p = new Promise((resolve, reject) => {
      const s = document.createElement('script');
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
      const link = document.createElement('link');
      link.rel = 'stylesheet';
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
      loadedModules.set(url, import(/* @vite-ignore */ url));
    }
    return loadedModules.get(url);
  },

  /** Load an optional module relative to CONFIG.utilsBase */
  loadPlugin(relativePath) {
    const base = CONFIG.utilsBase.replace(/\/+$/, '');
    const clean = String(relativePath).replace(/^\/+/, '');
    return this.loadModule(`${base}/${clean}`);
  },

  load(nameOrUrl, options = {}) {
    const preset = LIB_PRESETS[nameOrUrl];
    if (preset) {
      return preset.type === 'module'
        ? this.loadModule(preset.url)
        : this.loadScript(preset.url, { globalName: preset.globalName, ...options });
    }
    if (options.type === 'module') return this.loadModule(nameOrUrl);
    if (options.type === 'css' || /\.css(\?|$)/i.test(nameOrUrl)) return this.loadStyle(nameOrUrl);
    return this.loadScript(nameOrUrl, options);
  },
};