import { libs } from '../core/libs.js';

/** Full AST obfuscation via lazy-loaded javascript-obfuscator */
export async function obfuscatePro(code, options = { compact: true, stringArray: true }) {
  const Obf = await libs.load('obfuscator');
  return Obf.obfuscate(String(code), options).getObfuscatedCode();
}

/** Format / beautify JS via lazy-loaded js-beautify */
export async function beautify(code, options = { indent_size: 2 }) {
  const beautifier = await libs.load('beautify');
  return beautifier(String(code), options);
}