import { isPlainObject } from '../internal.js';

export function createMockResponse(body = '', { status = 200, statusText = 'OK', headers = {} } = {}) {
  const hdrs = new Headers(headers);
  let payload = body;

  if (isPlainObject(body) || Array.isArray(body)) {
    payload = JSON.stringify(body);
    if (!hdrs.has('Content-Type')) hdrs.set('Content-Type', 'application/json');
  }

  return new Response(payload, { status, statusText, headers: hdrs });
}

function matchesRule(rule, ctx) {
  if (rule.method) {
    const allowed = Array.isArray(rule.method)
      ? rule.method.map((m) => m.toUpperCase())
      : [String(rule.method).toUpperCase()];
    if (!allowed.includes(ctx.method)) return false;
  }

  if (!rule.url) return true;
  if (typeof rule.url === 'function') return Boolean(rule.url(ctx.url, ctx));
  if (rule.url instanceof RegExp) return rule.url.test(ctx.url);
  return ctx.url.includes(String(rule.url));
}

export function createNetworkInterceptor({
  fetch: interceptFetch = true,
  xhr: interceptXhr = false,
  target = globalThis,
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

    if (interceptFetch && typeof target.fetch === 'function') {
      originalFetch = target.fetch.bind(target);
      target.fetch = async (input, init = {}) => {
        const isReq = typeof Request !== 'undefined' && input instanceof Request;
        let ctx = {
          type: 'fetch',
          url: isReq ? input.url : String(input),
          method: (init.method || (isReq ? input.method : 'GET')).toUpperCase(),
          init: { ...init },
          input,
        };

        const matched = rules.filter((r) => matchesRule(r, ctx));

        for (const rule of matched) {
          if (typeof rule.before === 'function') {
            const res = await rule.before(ctx);
            if (res instanceof Response) return res;
            if (res && typeof res === 'object' && 'url' in res) ctx = res;
          }
        }

        try {
          const fetchArg = isReq && ctx.url === input.url ? input : ctx.url;
          let response = await originalFetch(fetchArg, ctx.init);

          for (const rule of matched) {
            if (typeof rule.after === 'function') {
              const next = await rule.after(response, ctx);
              if (next instanceof Response) response = next;
            }
          }
          return response;
        } catch (err) {
          for (const rule of matched) {
            if (typeof rule.onError === 'function') await rule.onError(err, ctx);
          }
          throw err;
        }
      };
    }

    if (interceptXhr && typeof target.XMLHttpRequest === 'function') {
      const proto = target.XMLHttpRequest.prototype;
      originalXhrOpen = proto.open;
      originalXhrSend = proto.send;
      originalXhrSetHeader = proto.setRequestHeader;

      proto.open = function (method, url, ...rest) {
        this.__interceptorCtx = {
          type: 'xhr',
          method: String(method).toUpperCase(),
          url: String(url),
          headers: {},
          body: null,
        };
        return originalXhrOpen.call(this, method, url, ...rest);
      };

      proto.setRequestHeader = function (name, value) {
        if (this.__interceptorCtx) this.__interceptorCtx.headers[name] = value;
        return originalXhrSetHeader.call(this, name, value);
      };

      proto.send = function (body = null) {
        const ctx = this.__interceptorCtx;
        if (!ctx) return originalXhrSend.call(this, body);

        ctx.body = body;
        const matched = rules.filter((r) => matchesRule(r, ctx));

        for (const rule of matched) {
          if (typeof rule.before === 'function') rule.before(ctx);
        }

        if (matched.some((r) => typeof r.after === 'function')) {
          this.addEventListener('loadend', () => {
            for (const rule of matched) {
              if (typeof rule.after === 'function') rule.after(this, ctx);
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

    if (originalXhrOpen && typeof target.XMLHttpRequest === 'function') {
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
    onRequest(url, before, method) {
      return addRule({ url, method, before });
    },
    onResponse(url, after, method) {
      return addRule({ url, method, after });
    },
    mock(url, responseOrFactory, { method, status = 200, headers = {} } = {}) {
      return addRule({
        url,
        method,
        before: async (ctx) => {
          const result =
            typeof responseOrFactory === 'function'
              ? await responseOrFactory(ctx)
              : responseOrFactory;
          return result instanceof Response
            ? result
            : createMockResponse(result, { status, headers });
        },
      });
    },
    enable,
    disable,
    restore: disable,
    clear() {
      rules.length = 0;
      return api;
    },
    isEnabled: () => enabled,
  };

  return api;
}