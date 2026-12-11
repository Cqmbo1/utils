export const asyncUtils = {
  sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  },

  debounce(fn, delay = 250, { immediate = false } = {}) {
    let timer = null;
    const debounced = function (...args) {
      const callNow = immediate && !timer;
      clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        if (!immediate) fn.apply(this, args);
      }, delay);
      if (callNow) fn.apply(this, args);
    };
    debounced.cancel = () => {
      clearTimeout(timer);
      timer = null;
    };
    return debounced;
  },

  throttle(fn, limit = 250) {
    let waiting = false;
    let lastArgs = null;
    let lastThis = null;

    return function (...args) {
      if (!waiting) {
        fn.apply(this, args);
        waiting = true;
        setTimeout(() => {
          waiting = false;
          if (lastArgs) {
            const a = lastArgs;
            const t = lastThis;
            lastArgs = null;
            lastThis = null;
            fn.apply(t, a);
          }
        }, limit);
      } else {
        lastArgs = args;
        lastThis = this;
      }
    };
  },

  withTimeout(promise, ms, message = `Operation timed out after ${ms}ms`) {
    let timer;
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(message)), ms);
    });
    return Promise.race([Promise.resolve(promise), timeout]).finally(() => clearTimeout(timer));
  },

  async retry(
    fn,
    { attempts = 3, delay = 300, backoff = 2, maxDelay = 10000, shouldRetry = () => true } = {}
  ) {
    let lastErr;
    for (let attempt = 1; attempt <= attempts; attempt++) {
      try {
        return await fn(attempt);
      } catch (err) {
        lastErr = err;
        if (attempt >= attempts || !shouldRetry(err, attempt)) break;
        const wait = Math.min(delay * Math.pow(backoff, attempt - 1), maxDelay);
        await this.sleep(wait);
      }
    }
    throw lastErr;
  },

  /** Run async tasks over `items` with a max concurrency cap */
  async pool(items, concurrency, workerFn) {
    const results = new Array(items.length);
    let index = 0;

    async function worker() {
      while (index < items.length) {
        const current = index++;
        results[current] = await workerFn(items[current], current);
      }
    }

    const count = Math.max(1, Math.min(concurrency, items.length));
    await Promise.all(Array.from({ length: count }, worker));
    return results;
  },
};