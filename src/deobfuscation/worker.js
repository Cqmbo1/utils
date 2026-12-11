import { CONFIG } from '../internal.js';

function isCrossOrigin(url) {
  try {
    const base = globalThis.location?.href;
    if (!base) return /^https?:\/\//i.test(url);
    return new URL(url, base).origin !== globalThis.location.origin;
  } catch {
    return false;
  }
}

/**
 * Cross-origin safe Web Worker connector.
 * Fetches GitHub/jsDelivr module workers into a Blob URL, queues concurrent jobs,
 * and auto-respawns the worker if a heavy AST pass times out.
 */
export function connectWorker(workerUrl, { type = 'module', timeout = CONFIG.workerTimeout } = {}) {
  let worker = null;
  let blobUrl = null;
  let ready = null;
  let queue = Promise.resolve();

  const spawn = async () => {
    if (worker) return worker;
    let targetUrl = workerUrl;

    if (isCrossOrigin(workerUrl)) {
      if (!blobUrl) {
        const res = await globalThis.fetch(workerUrl);
        if (!res.ok) throw new Error(`Worker fetch failed (${res.status}): ${workerUrl}`);
        const src = await res.text();
        blobUrl = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
      }
      targetUrl = blobUrl;
    }

    worker = new Worker(targetUrl, { type });
    return worker;
  };

  const reset = () => {
    if (worker) worker.terminate();
    worker = null;
    ready = null;
  };

  return {
    run(payload, { runTimeout = timeout } = {}) {
      const job = queue.then(async () => {
        if (!ready) ready = spawn();
        const w = await ready;

        return new Promise((resolve, reject) => {
          const timer =
            runTimeout > 0
              ? setTimeout(() => {
                  reset();
                  reject(new Error(`Deobfuscator worker timed out (${runTimeout}ms)`));
                }, runTimeout)
              : null;

          const done = (fn, val) => {
            clearTimeout(timer);
            w.removeEventListener('message', onMsg);
            w.removeEventListener('error', onErr);
            fn(val);
          };

          const onMsg = (e) => done(resolve, e.data);
          const onErr = (e) => {
            reset();
            done(reject, new Error(e?.message || 'Deobfuscator worker error'));
          };

          w.addEventListener('message', onMsg);
          w.addEventListener('error', onErr);
          w.postMessage(payload);
        });
      });

      queue = job.catch(() => {});
      return job;
    },

    terminate() {
      reset();
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
        blobUrl = null;
      }
    },
  };
}