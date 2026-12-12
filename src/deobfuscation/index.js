import { CONFIG, updateConfig, onConfigChange } from '../internal.js';
import { libs } from '../core/libs.js';
import { beautify } from '../obfuscation/pro.js';
import { connectWorker } from './worker.js';

let defaultWorker = null;

function disposeDefaultWorker() {
  if (defaultWorker) {
    defaultWorker.terminate();
    defaultWorker = null;
  }
}

// Automatically recycle the cached worker if CONFIG.workerUrl or CONFIG.workerTimeout changes
onConfigChange((next, prev) => {
  if (next.workerUrl !== prev.workerUrl || next.workerTimeout !== prev.workerTimeout) {
    disposeDefaultWorker();
  }
});

export function configure(overrides = {}) {
  const mapped = {};
  if ('unpackersUrl' in overrides) mapped.unpackersUrl = overrides.unpackersUrl;
  if ('workerUrl' in overrides) mapped.workerUrl = overrides.workerUrl;
  if ('timeout' in overrides) mapped.workerTimeout = overrides.timeout;
  if ('workerTimeout' in overrides) mapped.workerTimeout = overrides.workerTimeout;
  return updateConfig(mapped);
}

/**
 * Two-tier lazy deobfuscation pipeline:
 * 1) Runs Cqmbo1/deobfuscate unpackers.min.mjs (when useUnpackers: true & unpackersUrl is set)
 * 2) Escalates to Cqmbo1/deobfuscate unspooler-worker.js in a Web Worker (when deep: true)
 */
export async function deobfuscate(
  source,
  {
    rename = false,
    deep = true,
    useUnpackers = true,
    skip = [],
    format = false,
    timeout = CONFIG.workerTimeout,
  } = {}
) {
  let current = String(source);
  let staticLayers = [];

  if (useUnpackers && CONFIG.unpackersUrl) {
    const mod = await libs.loadModule(CONFIG.unpackersUrl);
    const fast = mod.deobfuscate(current, { skip });
    current = fast.code;
    staticLayers = fast.layers || [];

    if (!deep) {
      if (format) current = await beautify(current);
      return { code: current, staticLayers, engine: 'unpackers' };
    }
  }

  if (!defaultWorker) {
    defaultWorker = connectWorker(CONFIG.workerUrl, { timeout });
  }

  const msg = await defaultWorker.run(
    { code: current, options: { rename } },
    { runTimeout: timeout }
  );

  if (!msg || !msg.ok) {
    throw new Error(msg?.error || 'Unspooler failed to deobfuscate input.');
  }

  let code = msg.result.code;
  if (format) code = await beautify(code);

  return {
    ...msg.result,
    code,
    staticLayers,
    engine: 'unspooler',
  };
}

export { connectWorker, disposeDefaultWorker as terminateWorker };

export const deobfuscation = {
  configure,
  connectWorker,
  deobfuscate,
  terminateWorker: disposeDefaultWorker,
};