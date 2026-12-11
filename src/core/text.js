import { escapeRegex } from '../internal.js';
import { collection } from './collection.js';
import { crypto } from './crypto.js';

const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const HTML_UNESCAPE_MAP = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&#x27;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
};

function splitWords(str) {
  return String(str)
    .replace(/([a-z\d])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/[^a-zA-Z\d]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export const text = {
  capitalize(str) {
    const s = String(str);
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
  },

  titleCase(str) {
    return String(str)
      .toLowerCase()
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
  },

  camelCase(str) {
    const parts = splitWords(str);
    return parts
      .map((w, idx) =>
        idx === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
      )
      .join('');
  },

  pascalCase(str) {
    return splitWords(str)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join('');
  },

  kebabCase(str) {
    return splitWords(str)
      .map((w) => w.toLowerCase())
      .join('-');
  },

  snakeCase(str) {
    return splitWords(str)
      .map((w) => w.toLowerCase())
      .join('_');
  },

  constantCase(str) {
    return splitWords(str)
      .map((w) => w.toUpperCase())
      .join('_');
  },

  slugify(str, { separator = '-', lowercase = true } = {}) {
    let out = String(str)
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9\s-_]/g, '')
      .trim()
      .replace(/[\s-_]+/g, separator);
    const esc = escapeRegex(separator);
    out = out.replace(new RegExp(`^${esc}+|${esc}+$`, 'g'), '');
    return lowercase ? out.toLowerCase() : out;
  },

  truncate(str, maxLength = 100, { suffix = '...', wordBoundary = false } = {}) {
    const s = String(str);
    if (s.length <= maxLength) return s;
    const cutLen = Math.max(0, maxLength - suffix.length);
    let sliced = s.slice(0, cutLen);
    if (wordBoundary) {
      const lastSpace = sliced.lastIndexOf(' ');
      if (lastSpace > 0) sliced = sliced.slice(0, lastSpace);
    }
    return `${sliced.trimEnd()}${suffix}`;
  },

  padStart(str, length, char = ' ') {
    return String(str).padStart(length, char);
  },

  padEnd(str, length, char = ' ') {
    return String(str).padEnd(length, char);
  },

  collapseWhitespace(str) {
    return String(str).replace(/\s+/g, ' ').trim();
  },

  isBlank(str) {
    return str === null || str === undefined || String(str).trim().length === 0;
  },

  reverse(str) {
    return Array.from(String(str)).reverse().join('');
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

  indent(str, spaces = 2, char = ' ') {
    const pad = char.repeat(spaces);
    return String(str)
      .split(/\r?\n/)
      .map((line) => (line.length ? `${pad}${line}` : line))
      .join('\n');
  },

  dedent(str) {
    const rawLines = String(str).split(/\r?\n/);
    const nonEmpty = rawLines.filter((l) => l.trim().length > 0);
    if (nonEmpty.length === 0) return String(str).trim();
    const minIndent = Math.min(...nonEmpty.map((l) => l.match(/^[ \t]*/)[0].length));
    return rawLines.map((l) => l.slice(minIndent)).join('\n').trim();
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
    return this.unescapeHtml(String(html).replace(/<[^>]*>/g, ''));
  },

  /** Interpolate {{path}} tokens against a data object */
  template(tpl, data = {}, { fallback = '' } = {}) {
    return String(tpl).replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_, path) => {
      const val = collection.getPath(data, path, undefined);
      return val === undefined || val === null ? String(fallback) : String(val);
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

  mask(str, { visibleStart = 2, visibleEnd = 2, maskChar = '*' } = {}) {
    const s = String(str);
    if (s.length <= visibleStart + visibleEnd) return maskChar.repeat(s.length);
    const maskedLen = s.length - visibleStart - visibleEnd;
    return `${s.slice(0, visibleStart)}${maskChar.repeat(maskedLen)}${visibleEnd > 0 ? s.slice(-visibleEnd) : ''}`;
  },

  randomString(
    length = 16,
    {
      charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
      secure = false,
    } = {}
  ) {
    if (!charset.length) throw new Error('Charset must not be empty');
    let out = '';
    for (let i = 0; i < length; i++) {
      const idx = crypto.randomNumber(0, charset.length - 1, { integer: true, secure });
      out += charset[idx];
    }
    return out;
  },
};