import { toBytes, bytesToBase64 } from '../internal.js';
import { libs } from '../core/libs.js';

/** UTF-8 safe full percent-encoding (every byte -> %XX) */
export function fullUrlEncode(sourceCode) {
  return Array.from(toBytes(sourceCode), (b) => '%' + b.toString(16).padStart(2, '0').toUpperCase()).join('');
}

/** Wrap JS source in a UTF-8 safe URL-encoded loader */
export function obfuscateUrl(sourceCode, { runner = 'Function' } = {}) {
  const encoded = fullUrlEncode(sourceCode);
  return runner === 'eval'
    ? `eval(decodeURIComponent("${encoded}"));`
    : `new Function(decodeURIComponent("${encoded}"))();`;
}

/** Wrap JS source in a UTF-8 safe Base64 loader */
export function obfuscateBase64(sourceCode) {
  const b64 = bytesToBase64(toBytes(sourceCode));
  return `new Function(new TextDecoder().decode(Uint8Array.from(atob("${b64}"),c=>c.charCodeAt(0))))();`;
}

/** Offline CSS/HTML/light-JS minifier, or full Terser JS minifier via CDN */
export async function minify(code, { lang = 'js', full = false, terserOptions = {} } = {}) {
  const src = String(code);
  if (lang === 'css') {
    return src
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\s*([{}:;,>~+])\s*/g, '$1')
      .replace(/;}/g, '}')
      .replace(/\s+/g, ' ')
      .trim();
  }
  if (lang === 'html') {
    return src
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/>\s+</g, '><')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }
  if (full) {
    const Terser = await libs.load('terser');
    const out = await Terser.minify(src, terserOptions);
    return out.code;
  }
  return src.replace(/^\s+|\s+$/gm, '').replace(/\n{2,}/g, '\n');
}