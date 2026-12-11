import { url as urlUtils } from '../network/url.js';

const NAV_EVENT = 'cqmbo:navigate';

function emitNav(detail) {
  if (typeof globalThis.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
    globalThis.dispatchEvent(new CustomEvent(NAV_EVENT, { detail }));
  }
}

export const nav = {
  href: () => globalThis.location?.href ?? '',
  origin: () => globalThis.location?.origin ?? '',
  pathname: () => globalThis.location?.pathname ?? '',
  search: () => globalThis.location?.search ?? '',
  hash: () => globalThis.location?.hash ?? '',

  go(targetUrl, { replace = false } = {}) {
    if (typeof globalThis.location === 'undefined') return;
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
    globalThis.history?.pushState(state, '', targetUrl);
    emitNav({ from: prev, to: this.href(), state, type: 'push' });
  },

  replaceState(targetUrl, state = {}) {
    const prev = this.href();
    globalThis.history?.replaceState(state, '', targetUrl);
    emitNav({ from: prev, to: this.href(), state, type: 'replace' });
  },

  getParams() {
    return urlUtils.getParams(this.href());
  },

  getParam(key, fallback = null) {
    return urlUtils.getParam(this.href(), key, fallback);
  },

  setParams(params = {}, { replace = true, merge = true } = {}) {
    const next = urlUtils.setParams(this.href(), params, { merge });
    if (replace) this.replaceState(next);
    else this.pushState(next);
    return next;
  },

  removeParams(keys = [], { replace = true } = {}) {
    const next = urlUtils.removeParams(this.href(), keys);
    if (replace) this.replaceState(next);
    else this.pushState(next);
    return next;
  },

  getHash() {
    return this.hash().replace(/^#/, '');
  },

  setHash(value, { replace = false } = {}) {
    const clean = value ? (String(value).startsWith('#') ? String(value) : `#${value}`) : '';
    const base = this.href().split('#')[0];
    const next = `${base}${clean}`;
    if (replace) this.replaceState(next);
    else this.pushState(next);
    return next;
  },

  /** Subscribe to SPA and browser route changes (returns unsubscribe function) */
  onRouteChange(handler) {
    if (typeof globalThis.addEventListener !== 'function') return () => {};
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
        event,
      });
    };

    const onPop = (e) => notify('popstate', e);
    const onHash = (e) => notify('hashchange', e);
    const onCustom = (e) => notify(e.detail?.type || 'navigate', e);

    globalThis.addEventListener('popstate', onPop);
    globalThis.addEventListener('hashchange', onHash);
    globalThis.addEventListener(NAV_EVENT, onCustom);

    const hasNavApi = typeof globalThis.navigation?.addEventListener === 'function';
    const onNavEntry = (e) => notify('navigation', e);
    if (hasNavApi) {
      globalThis.navigation.addEventListener('currententrychange', onNavEntry);
    }

    return () => {
      globalThis.removeEventListener('popstate', onPop);
      globalThis.removeEventListener('hashchange', onHash);
      globalThis.removeEventListener(NAV_EVENT, onCustom);
      if (hasNavApi) {
        globalThis.navigation.removeEventListener('currententrychange', onNavEntry);
      }
    };
  },

  openTab(targetUrl, { features = '' } = {}) {
    const tokens = new Set(
      features
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    );
    tokens.add('noopener');
    tokens.add('noreferrer');
    return globalThis.open?.(targetUrl, '_blank', Array.from(tokens).join(',')) ?? null;
  },

  getScroll() {
    return {
      x: globalThis.scrollX ?? globalThis.pageXOffset ?? 0,
      y: globalThis.scrollY ?? globalThis.pageYOffset ?? 0,
    };
  },

  scrollToTop(behavior = 'smooth') {
    globalThis.scrollTo?.({ top: 0, left: 0, behavior });
  },
};