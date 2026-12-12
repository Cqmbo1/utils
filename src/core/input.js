const IS_MAC =
  typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);

const KEY_ALIASES = {
  esc: 'escape',
  return: 'enter',
  space: ' ',
  spacebar: ' ',
  del: 'delete',
  up: 'arrowup',
  down: 'arrowdown',
  left: 'arrowleft',
  right: 'arrowright',
};

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function normalizeKey(key) {
  const lower = String(key).toLowerCase();
  return KEY_ALIASES[lower] ?? lower;
}

function parseShortcut(combo) {
  const parts = String(combo)
    .toLowerCase()
    .split('+')
    .map((p) => p.trim())
    .filter(Boolean);

  const spec = { ctrl: false, alt: false, shift: false, meta: false, key: '' };
  for (const part of parts) {
    if (part === 'mod') {
      if (IS_MAC) spec.meta = true;
      else spec.ctrl = true;
    } else if (part === 'ctrl' || part === 'control') {
      spec.ctrl = true;
    } else if (part === 'alt' || part === 'option') {
      spec.alt = true;
    } else if (part === 'shift') {
      spec.shift = true;
    } else if (part === 'meta' || part === 'cmd' || part === 'command' || part === 'super') {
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
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return Boolean(el.isContentEditable);
}

export const input = {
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

    target.addEventListener('keydown', listener);
    return () => target.removeEventListener('keydown', listener);
  },

  bindShortcuts(map, options = {}) {
    const unsubs = Object.entries(map).map(([combo, fn]) => this.onShortcut(combo, fn, options));
    return () => unsubs.forEach((off) => off());
  },

  /** Track currently held keys */
  createKeyTracker(target = globalThis) {
    const pressed = new Set();
    const onDown = (e) => pressed.add(normalizeKey(e.key));
    const onUp = (e) => pressed.delete(normalizeKey(e.key));
    const onBlur = () => pressed.clear();

    target.addEventListener('keydown', onDown);
    target.addEventListener('keyup', onUp);
    target.addEventListener('blur', onBlur);

    return {
      isPressed: (key) => pressed.has(normalizeKey(key)),
      getPressed: () => Array.from(pressed),
      destroy() {
        target.removeEventListener('keydown', onDown);
        target.removeEventListener('keyup', onUp);
        target.removeEventListener('blur', onBlur);
        pressed.clear();
      },
    };
  },

  async copyText(text) {
    const str = String(text);
    if (globalThis.navigator?.clipboard?.writeText) {
      try {
        await globalThis.navigator.clipboard.writeText(str);
        return true;
      } catch {
        // Fall through to textarea fallback
      }
    }
    if (typeof document === 'undefined') return false;
    const ta = document.createElement('textarea');
    ta.value = str;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } finally {
      ta.remove();
    }
    return ok;
  },

  async readText() {
    if (!globalThis.navigator?.clipboard?.readText) {
      throw new Error('Clipboard readText API is unavailable.');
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
        if (el.type === 'checkbox') {
          el.checked = Array.isArray(value) ? value.map(String).includes(el.value) : Boolean(value);
        } else if (el.type === 'radio') {
          el.checked = String(el.value) === String(value);
        } else if (el.tagName === 'SELECT' && el.multiple && Array.isArray(value)) {
          const vals = new Set(value.map(String));
          for (const opt of el.options) opt.selected = vals.has(opt.value);
        } else {
          el.value = value ?? '';
        }
      }
    }
    return form;
  },

  onOutsideClick(element, handler, { event = 'pointerdown' } = {}) {
    if (typeof document === 'undefined') return () => {};
    const listener = (e) => {
      if (element && !element.contains(e.target)) handler(e);
    };
    document.addEventListener(event, listener, true);
    return () => document.removeEventListener(event, listener, true);
  },

  /** Constrain Tab navigation inside `container` (returns cleanup function) */
  trapFocus(container) {
    const getFocusable = () =>
      Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement
      );

    const onKeyDown = (e) => {
      if (e.key !== 'Tab') return;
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

    container.addEventListener('keydown', onKeyDown);
    return () => container.removeEventListener('keydown', onKeyDown);
  },
};