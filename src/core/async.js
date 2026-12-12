export function sleep(ms = 0, signal = null) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason ?? new DOMException('Aborted', 'AbortError'));
      return;
    }

    const onAbort = () => {
      clearTimeout(timer);
      reject(signal.reason ?? new DOMException('Aborted', 'AbortError'));
    };

    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, Math.max(0, Number(ms) || 0));

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export function debounce(fn, wait = 200, { leading = false, trailing = true } = {}) {
  let timer = null;
  let lastArgs = null;
  let lastThis = null;

  function invoke() {
    const args = lastArgs;
    const ctx = lastThis;
    lastArgs = null;
    lastThis = null;
    return fn.apply(ctx, args);
  }

  function debounced(...args) {
    lastArgs = args;
    lastThis = this;
    const callNow = leading && !timer;

    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      if (trailing && lastArgs) invoke();
    }, wait);

    if (callNow) return invoke();
  }

  debounced.cancel = () => {
    clearTimeout(timer);
    timer = null;
    lastArgs = null;
    lastThis = null;
  };

  debounced.flush = () => {
    if (!timer) return;
    clearTimeout(timer);
    timer = null;
    if (lastArgs) return invoke();
  };

  return debounced;
}

export function throttle(fn, wait = 200, { leading = true, trailing = true } = {}) {
  let lastTime = 0;
  let timer = null;
  let lastArgs = null;
  let lastThis = null;

  function invoke(now) {
    lastTime = now;
    const args = lastArgs;
    const ctx = lastThis;
    lastArgs = null;
    lastThis = null;
    return fn.apply(ctx, args);
  }

  function throttled(...args) {
    const now = Date.now();
    if (!lastTime && !leading) lastTime = now;

    const remaining = wait - (now - lastTime);
    lastArgs = args;
    lastThis = this;

    if (remaining <= 0 || remaining > wait) {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      return invoke(now);
    }

    if (!timer && trailing) {
      timer = setTimeout(() => {
        timer = null;
        if (lastArgs) invoke(leading ? Date.now() : 0);
      }, remaining);
    }
  }

  throttled.cancel = () => {
    clearTimeout(timer);
    timer = null;
    lastTime = 0;
    lastArgs = null;
    lastThis = null;
  };

  return throttled;
}

export function withTimeout(promiseOrFn, ms = 5000, message = `Operation timed out after ${ms}ms`) {
  const promise = typeof promiseOrFn === 'function' ? Promise.resolve().then(promiseOrFn) : Promise.resolve(promiseOrFn);
  if (ms <= 0 || !Number.isFinite(ms)) return promise;

  let timer = null;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), ms);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => {
    clearTimeout(timer);
  });
}

export async function retry(
  fn,
  {
    attempts = 3,
    delay = 200,
    backoff = 2,
    maxDelay = 30000,
    jitter = false,
    shouldRetry = null,
    onRetry = null,
  } = {}
) {
  const maxAttempts = Math.max(1, Number(attempts) || 1);
  let lastError;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn(attempt);
    } catch (err) {
      lastError = err;
      if (attempt >= maxAttempts) break;
      if (typeof shouldRetry === 'function' && !shouldRetry(err, attempt)) break;

      let waitMs = Math.min(maxDelay, delay * Math.pow(backoff, attempt - 1));
      if (jitter) waitMs = Math.round(waitMs * (0.5 + Math.random() * 0.5));

      if (typeof onRetry === 'function') await onRetry(err, attempt, waitMs);
      if (waitMs > 0) await sleep(waitMs);
    }
  }

  throw lastError;
}

export async function pool(itemsOrTasks, workerOrConcurrency = 4, maybeConcurrency = 4) {
  const hasWorker = typeof workerOrConcurrency === 'function';
  const list = Array.from(itemsOrTasks || []);
  const worker = hasWorker ? workerOrConcurrency : (task) => task();
  const concurrency = Math.max(1, Number(hasWorker ? maybeConcurrency : workerOrConcurrency) || 1);

  const results = new Array(list.length);
  let nextIndex = 0;

  async function runWorker() {
    while (nextIndex < list.length) {
      const idx = nextIndex++;
      results[idx] = await worker(list[idx], idx);
    }
  }

  const count = Math.min(concurrency, list.length);
  await Promise.all(Array.from({ length: count }, runWorker));
  return results;
}

export const asyncUtils = {
  sleep,
  debounce,
  throttle,
  withTimeout,
  retry,
  pool,
};