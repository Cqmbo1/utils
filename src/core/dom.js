import { isPlainObject, escapeAttr } from '../internal.js';

function appendChild(parent, child) {
  if (child === null || child === undefined || child === false) return;
  if (Array.isArray(child)) {
    for (const item of child) appendChild(parent, item);
  } else if (child instanceof Node) {
    parent.appendChild(child);
  } else {
    parent.appendChild(document.createTextNode(String(child)));
  }
}

export const dom = {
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
    const selector =
      value === undefined ? `[${escapeAttr(name)}]` : `[${escapeAttr(name)}="${escapeAttr(value)}"]`;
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
    } else if (attrs !== null && attrs !== undefined) {
      appendChild(el, attrs);
    }
    for (const child of children) appendChild(el, child);
    return el;
  },

  setAttrs(el, attrs = {}) {
    for (const [key, val] of Object.entries(attrs)) {
      if (val === null || val === undefined || val === false) {
        el.removeAttribute(key);
      } else if (key === 'class' || key === 'className') {
        el.className = Array.isArray(val) ? val.filter(Boolean).join(' ') : String(val);
      } else if (key === 'style') {
        if (isPlainObject(val)) this.setStyles(el, val);
        else el.style.cssText = String(val);
      } else if (key === 'dataset' && isPlainObject(val)) {
        for (const [dk, dv] of Object.entries(val)) {
          if (dv === null || dv === undefined) delete el.dataset[dk];
          else el.dataset[dk] = String(dv);
        }
      } else if (key === 'text') {
        el.textContent = String(val);
      } else if (key === 'html') {
        el.innerHTML = String(val);
      } else if (key.startsWith('on') && typeof val === 'function') {
        el.addEventListener(key.slice(2).toLowerCase(), val);
      } else if (val === true) {
        el.setAttribute(key, '');
      } else {
        el.setAttribute(key, String(val));
      }
    }
    return el;
  },

  setStyles(el, styles = {}) {
    for (const [prop, val] of Object.entries(styles)) {
      if (prop.startsWith('--')) {
        el.style.setProperty(prop, val === null || val === undefined ? '' : String(val));
      } else {
        el.style[prop] = val === null || val === undefined ? '' : String(val);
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
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) {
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

  scrollIntoView(el, { behavior = 'smooth', block = 'nearest', inline = 'nearest' } = {}) {
    el?.scrollIntoView({ behavior, block, inline });
  },

  ready(fn) {
    if (document.readyState !== 'loading') {
      fn();
    } else {
      document.addEventListener('DOMContentLoaded', fn, { once: true });
    }
  },

  waitForElement(selector, { root = document, timeout = 10000 } = {}) {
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
      style = document.createElement('style');
      if (id) style.id = id;
      parent.appendChild(style);
    }
    style.textContent = cssText;
    return style;
  },

  injectScript(src, { async = true, defer = false, module = false, id, attrs = {}, parent = document.head } = {}) {
    if (id && document.getElementById(id)) return Promise.resolve(document.getElementById(id));
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = async;
      script.defer = defer;
      if (module) script.type = 'module';
      if (id) script.id = id;
      this.setAttrs(script, attrs);
      script.onload = () => resolve(script);
      script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
      parent.appendChild(script);
    });
  },
};