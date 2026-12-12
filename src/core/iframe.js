import { crypto } from './crypto.js';
import { dom } from './dom.js';

const CHANNEL_NS = '__cqmbo_iframe_rpc__';

function resolveWindow(target) {
  if (!target) return null;
  if (typeof HTMLIFrameElement !== 'undefined' && target instanceof HTMLIFrameElement) {
    return target.contentWindow;
  }
  try {
    if ('contentWindow' in target && target.contentWindow) {
      return target.contentWindow;
    }
  } catch {
    // Cross-origin WindowProxy: target is already the Window
  }
  return target;
}

export const iframe = {
  /** Create and configure an <iframe> element */
  create({
    src,
    srcdoc,
    id,
    title = 'Embedded frame',
    sandbox,
    allow,
    loading = 'lazy',
    referrerPolicy = 'no-referrer',
    styles = {},
    attrs = {},
  } = {}) {
    const el = document.createElement('iframe');
    el.title = title;
    el.loading = loading;
    el.referrerPolicy = referrerPolicy;

    if (id) el.id = id;
    if (src !== undefined) el.src = src;
    if (srcdoc !== undefined) el.srcdoc = srcdoc;
    if (sandbox !== undefined) {
      el.setAttribute('sandbox', Array.isArray(sandbox) ? sandbox.join(' ') : String(sandbox));
    }
    if (allow !== undefined) {
      el.setAttribute('allow', Array.isArray(allow) ? allow.join('; ') : String(allow));
    }

    dom.setAttrs(el, attrs);
    dom.setStyles(el, {
      border: '0',
      width: '100%',
      ...styles,
    });

    return el;
  },

  /** Create, mount into `parent`, and resolve once loaded */
  inject(parent = document.body, options = {}) {
    const el = this.create(options);
    return new Promise((resolve, reject) => {
      el.addEventListener('load', () => resolve(el), { once: true });
      el.addEventListener('error', (err) => reject(err), { once: true });
      parent.appendChild(el);
    });
  },

  destroy(el) {
    if (!el) return;
    try {
      el.src = 'about:blank';
    } catch {
      // Ignore cross-origin navigation restrictions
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
  send(target, type, payload = null, { targetOrigin = '*', transfer = [] } = {}) {
    const win = resolveWindow(target);
    if (!win || typeof win.postMessage !== 'function') {
      throw new Error('Invalid postMessage target');
    }
    win.postMessage({ [CHANNEL_NS]: true, kind: 'event', type, payload }, targetOrigin, transfer);
  },

  /** Listen for structured postMessages (returns unsubscribe function) */
  onMessage(handler, { origin = '*', source = null, type = null } = {}) {
    if (typeof globalThis.addEventListener !== 'function') return () => {};
    const expectedWin = resolveWindow(source);

    const listener = (event) => {
      if (origin !== '*' && event.origin !== origin) return;
      if (expectedWin && event.source !== expectedWin) return;
      const data = event.data;
      if (!data || typeof data !== 'object' || data[CHANNEL_NS] !== true) return;
      if (type && data.type !== type) return;
      handler(data.payload, { type: data.type, kind: data.kind, origin: event.origin, event });
    };

    globalThis.addEventListener('message', listener);
    return () => globalThis.removeEventListener('message', listener);
  },

  /** Send an RPC request over postMessage and await a correlated response */
  request(target, method, payload = null, { targetOrigin = '*', timeout = 5000 } = {}) {
    const win = resolveWindow(target);
    if (!win || typeof win.postMessage !== 'function') {
      throw new Error('Invalid postMessage target');
    }

    const id = crypto.randomId(12);

    return new Promise((resolve, reject) => {
      let timer = null;

      const cleanup = () => {
        if (timer) clearTimeout(timer);
        globalThis.removeEventListener('message', onReply);
      };

      const onReply = (event) => {
        if (targetOrigin !== '*' && event.origin !== targetOrigin) return;
        const msg = event.data;
        if (!msg || msg[CHANNEL_NS] !== true || msg.kind !== 'response' || msg.id !== id) return;
        cleanup();
        if (msg.error) reject(new Error(msg.error));
        else resolve(msg.result);
      };

      globalThis.addEventListener('message', onReply);

      if (timeout > 0) {
        timer = setTimeout(() => {
          cleanup();
          reject(new Error(`Iframe RPC "${method}" timed out after ${timeout}ms`));
        }, timeout);
      }

      win.postMessage({ [CHANNEL_NS]: true, kind: 'request', id, method, payload }, targetOrigin);
    });
  },

  /** Bidirectional RPC + event bridge between parent and iframe */
  createBridge(target, { origin = '*' } = {}) {
    const handlers = new Map();
    const eventListeners = new Map();
    const targetWin = () => resolveWindow(target);

    const listener = async (event) => {
      if (origin !== '*' && event.origin !== origin) return;
      const expected = targetWin();
      if (expected && event.source !== expected) return;

      const msg = event.data;
      if (!msg || typeof msg !== 'object' || msg[CHANNEL_NS] !== true) return;

      if (msg.kind === 'request') {
        const fn = handlers.get(msg.method);
        const replyTarget = event.source || expected;
        const replyOrigin = event.origin && event.origin !== 'null' ? event.origin : origin;
        if (!fn) {
          replyTarget?.postMessage(
            { [CHANNEL_NS]: true, kind: 'response', id: msg.id, error: `Unknown method: ${msg.method}` },
            replyOrigin
          );
          return;
        }
        try {
          const result = await fn(msg.payload, event);
          replyTarget?.postMessage(
            { [CHANNEL_NS]: true, kind: 'response', id: msg.id, result },
            replyOrigin
          );
        } catch (err) {
          replyTarget?.postMessage(
            { [CHANNEL_NS]: true, kind: 'response', id: msg.id, error: err?.message || String(err) },
            replyOrigin
          );
        }
      } else if (msg.kind === 'event') {
        const set = eventListeners.get(msg.type);
        if (set) {
          for (const cb of Array.from(set)) cb(msg.payload, event);
        }
      }
    };

    globalThis.addEventListener('message', listener);

    return {
      handle(method, fn) {
        handlers.set(method, fn);
        return () => handlers.delete(method);
      },
      on(type, cb) {
        let set = eventListeners.get(type);
        if (!set) {
          set = new Set();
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
        globalThis.removeEventListener('message', listener);
        handlers.clear();
        eventListeners.clear();
      },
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
        // Cross-origin frame; use postMessage resize instead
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
        // Cross-origin frame
      }
    };

    el.addEventListener('load', attach);
    if (el.contentDocument?.readyState === 'complete') attach();

    return () => {
      el.removeEventListener('load', attach);
      if (stopObserve) stopObserve();
    };
  },
};