export class EventEmitter {
  constructor() {
    this._listeners = new Map();
  }

  on(event, handler) {
    if (typeof handler !== 'function') throw new TypeError('Event handler must be a function');
    let set = this._listeners.get(event);
    if (!set) {
      set = new Set();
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
    if (event !== '*') {
      const wildcards = this._listeners.get('*');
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
    if (event !== '*') {
      const wildcards = this._listeners.get('*');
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
    if (event !== undefined) this._listeners.delete(event);
    else this._listeners.clear();
    return this;
  }
}

export function createEventBus() {
  return new EventEmitter();
}

export const events = {
  EventEmitter,
  createEventBus,

  /** Attach a DOM event listener and return an unsubscribe function */
  on(target, eventName, handler, options) {
    target.addEventListener(eventName, handler, options);
    return () => target.removeEventListener(eventName, handler, options);
  },

  once(target, eventName, handler, options = {}) {
    const opts = typeof options === 'boolean' ? { capture: options, once: true } : { ...options, once: true };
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
  },
};