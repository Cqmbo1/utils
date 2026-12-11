import { fullUrlEncode, obfuscateUrl, obfuscateBase64, minify } from './light.js';
import { obfuscatePro, beautify } from './pro.js';

export { fullUrlEncode, obfuscateUrl, obfuscateBase64, obfuscatePro, minify, beautify };

export const obfuscation = {
  fullUrlEncode,
  obfuscateUrl,
  obfuscateBase64,
  obfuscatePro,
  minify,
  beautify,
};