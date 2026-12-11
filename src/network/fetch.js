import { isPlainObject } from '../internal.js';
import { asyncUtils } from '../core/async.js';
import { httpStatus } from './httpStatus.js';
import { url as urlUtils } from './url.js';

export class HttpError extends Error {
  constructor(message, { status, statusText, url, response, data = null } = {}) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.statusText = statusText;
    this.url = url;
    this.response = response;
    this.data = data;
  }
}

function combineSignals(signalA, signalB) {
  if (!signalA) return signalB;
  if (!signalB) return signalA;
  if (typeof AbortSignal.any === 'function') return AbortSignal.any([signalA, signalB]);

  const controller = new AbortController();
  const onAbort = () => controller.abort();
  if (signalA.aborted || signalB.aborted) {
    controller.abort();
    return controller.signal;
  }
  signalA.addEventListener('abort', onAbort, { once: true });
  signalB.addEventListener('abort', onAbort, { once: true });
  return controller.signal;
}

async function parseErrorBody(response) {
  try {
    const ct = response.headers.get('content-type') || '';
    const clone = response.clone();
    return ct.includes('application/json') ? await clone.json() : await clone.text();
  } catch {
    return null;
  }
}

export class FetchBuilder {
  constructor(targetUrl, defaults = {}) {
    this._url = String(targetUrl);
    this._method = (defaults.method || 'GET').toUpperCase();
    this._headers = new Headers(defaults.headers || {});
    this._query = { ...(defaults.query || {}) };
    this._body = defaults.body ?? undefined;
    this._timeout = defaults.timeout ?? 0;
    this._retries = defaults.retries ?? 0;
    this._retryOptions = {
      delay: defaults.retryDelay ?? 300,
      backoff: defaults.retryBackoff ?? 2,
      maxDelay: defaults.retryMaxDelay ?? 10000,
      retryOn: defaults.retryOn ?? null,
    };
    this._throwOnError = defaults.throwOnError ?? true;
    this._signal = defaults.signal ?? null;
    this._init = { ...(defaults.init || {}) };
    this._requestHooks = [...(defaults.requestHooks || [])];
    this._responseHooks = [...(defaults.responseHooks || [])];
    this._errorHooks = [...(defaults.errorHooks || [])];
  }

  method(m) {
    this._method = String(m).toUpperCase();
    return this;
  }
  get() { return this.method('GET'); }
  post() { return this.method('POST'); }
  put() { return this.method('PUT'); }
  patch() { return this.method('PATCH'); }
  delete() { return this.method('DELETE'); }
  head() { return this.method('HEAD'); }

  header(name, value) {
    if (value === null || value === undefined) this._headers.delete(name);
    else this._headers.set(name, String(value));
    return this;
  }

  headers(map = {}) {
    for (const [k, v] of Object.entries(map)) this.header(k, v);
    return this;
  }

  auth(token, scheme = 'Bearer') {
    return this.header('Authorization', scheme ? `${scheme} ${token}` : token);
  }

  basicAuth(username, password) {
    const encoded = btoa(`${username}:${password}`);
    return this.header('Authorization', `Basic ${encoded}`);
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
    if (!this._headers.has('Content-Type')) {
      this._headers.set('Content-Type', 'application/json');
    }
    return this;
  }

  form(data) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(data || {})) {
      if (v !== undefined && v !== null) params.append(k, String(v));
    }
    this._body = params.toString();
    this._headers.set('Content-Type', 'application/x-www-form-urlencoded;charset=UTF-8');
    return this;
  }

  formData(data) {
    if (data instanceof FormData) {
      this._body = data;
    } else {
      const fd = new FormData();
      for (const [k, v] of Object.entries(data || {})) {
        if (v !== undefined && v !== null) fd.append(k, v);
      }
      this._body = fd;
    }
    this._headers.delete('Content-Type');
    return this;
  }

  body(raw, contentType) {
    this._body = raw;
    if (contentType) this._headers.set('Content-Type', contentType);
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

  credentials(mode) { return this.option('credentials', mode); }
  mode(mode) { return this.option('mode', mode); }
  cache(mode) { return this.option('cache', mode); }
  redirect(mode) { return this.option('redirect', mode); }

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
    const finalUrl = Object.keys(this._query).length
      ? urlUtils.setParams(this._url, this._query)
      : this._url;

    const init = {
      ...this._init,
      method: this._method,
      headers: new Headers(this._headers),
    };

    if (this._body !== undefined && this._method !== 'GET' && this._method !== 'HEAD') {
      init.body = this._body;
    }

    return { url: finalUrl, init };
  }

  async send() {
    let ctx = this.build();
    for (const hook of this._requestHooks) {
      const next = await hook(ctx);
      if (next && typeof next === 'object') ctx = next;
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
              data,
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
      if (typeof this._retryOptions.retryOn === 'function') {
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
        shouldRetry,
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
}

export function fetchBuilder(targetUrl, defaults) {
  return new FetchBuilder(targetUrl, defaults);
}

export function createHttpClient(config = {}) {
  const {
    baseURL = '',
    headers = {},
    timeout = 0,
    retries = 0,
    retryDelay = 300,
    retryBackoff = 2,
    throwOnError = true,
    init = {},
  } = config;

  const requestHooks = [...(config.requestHooks || [])];
  const responseHooks = [...(config.responseHooks || [])];
  const errorHooks = [...(config.errorHooks || [])];

  function resolveUrl(path) {
    if (!baseURL || /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(String(path))) return String(path);
    return urlUtils.join(baseURL, path);
  }

  function builder(path, overrides = {}) {
    return new FetchBuilder(resolveUrl(path), {
      headers: { ...headers, ...(overrides.headers || {}) },
      timeout: overrides.timeout ?? timeout,
      retries: overrides.retries ?? retries,
      retryDelay: overrides.retryDelay ?? retryDelay,
      retryBackoff: overrides.retryBackoff ?? retryBackoff,
      throwOnError: overrides.throwOnError ?? throwOnError,
      init: { ...init, ...(overrides.init || {}) },
      requestHooks,
      responseHooks,
      errorHooks,
    });
  }

  async function request(path, options = {}) {
    const {
      method = 'GET',
      query,
      body,
      json,
      form,
      parse = 'json',
      signal,
      ...rest
    } = options;

    const b = builder(path, rest).method(method);
    if (query) b.query(query);
    if (signal) b.signal(signal);
    if (json !== undefined) b.json(json);
    else if (form !== undefined) b.form(form);
    else if (body !== undefined) {
      if (isPlainObject(body)) b.json(body);
      else b.body(body);
    }

    if (parse === 'response') return b.asResponse();
    if (parse === 'text') return b.asText();
    if (parse === 'blob') return b.asBlob();
    if (parse === 'arrayBuffer') return b.asArrayBuffer();
    return b.asJson();
  }

  return {
    builder,
    request,
    get: (path, options = {}) => request(path, { ...options, method: 'GET' }),
    head: (path, options = {}) => request(path, { ...options, method: 'HEAD', parse: 'response' }),
    delete: (path, options = {}) => request(path, { ...options, method: 'DELETE' }),
    post: (path, body, options = {}) => request(path, { ...options, method: 'POST', body }),
    put: (path, body, options = {}) => request(path, { ...options, method: 'PUT', body }),
    patch: (path, body, options = {}) => request(path, { ...options, method: 'PATCH', body }),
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
    },
  };
}

export async function request(targetUrl, options = {}) {
  return createHttpClient().request(targetUrl, options);
}

export async function fetchJson(targetUrl, options = {}) {
  return createHttpClient().request(targetUrl, { ...options, parse: 'json' });
}