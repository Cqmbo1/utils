export const math = {
  clamp(val, min, max) {
    if (min > max) [min, max] = [max, min];
    return Math.min(Math.max(val, min), max);
  },

  lerp(start, end, t) {
    return start + (end - start) * t;
  },

  inverseLerp(start, end, val) {
    if (start === end) return 0;
    return (val - start) / (end - start);
  },

  remap(val, inMin, inMax, outMin, outMax, { clamp = false } = {}) {
    const t = this.inverseLerp(inMin, inMax, val);
    const mapped = this.lerp(outMin, outMax, t);
    return clamp ? this.clamp(mapped, outMin, outMax) : mapped;
  },

  round(val, decimals = 0) {
    const factor = Math.pow(10, decimals);
    return Math.round((val + Number.EPSILON) * factor) / factor;
  },

  floor(val, decimals = 0) {
    const factor = Math.pow(10, decimals);
    return Math.floor(val * factor) / factor;
  },

  ceil(val, decimals = 0) {
    const factor = Math.pow(10, decimals);
    return Math.ceil(val * factor) / factor;
  },

  inRange(val, min, max, { inclusive = true } = {}) {
    if (min > max) [min, max] = [max, min];
    return inclusive ? val >= min && val <= max : val > min && val < max;
  },

  approxEqual(a, b, epsilon = 1e-9) {
    return Math.abs(a - b) <= epsilon;
  },

  toPercent(part, total, decimals = 2) {
    if (!total) return 0;
    return this.round((part / total) * 100, decimals);
  },

  sum(nums) {
    return nums.reduce((acc, n) => acc + Number(n), 0);
  },

  mean(nums) {
    if (!nums.length) return 0;
    return this.sum(nums) / nums.length;
  },

  average(nums) {
    return this.mean(nums);
  },

  median(nums) {
    if (!nums.length) return 0;
    const sorted = [...nums].map(Number).sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  },

  min(nums) {
    return nums.length ? Math.min(...nums) : Infinity;
  },

  max(nums) {
    return nums.length ? Math.max(...nums) : -Infinity;
  },

  range(nums) {
    return nums.length ? this.max(nums) - this.min(nums) : 0;
  },

  variance(nums, { sample = false } = {}) {
    if (nums.length <= (sample ? 1 : 0)) return 0;
    const avg = this.mean(nums);
    const sqDiffs = nums.reduce((acc, n) => acc + Math.pow(Number(n) - avg, 2), 0);
    return sqDiffs / (sample ? nums.length - 1 : nums.length);
  },

  stdDev(nums, { sample = false } = {}) {
    return Math.sqrt(this.variance(nums, { sample }));
  },

  percentile(nums, p) {
    if (!nums.length) return 0;
    const sorted = [...nums].map(Number).sort((a, b) => a - b);
    const pct = this.clamp(p, 0, 100) / 100;
    const idx = (sorted.length - 1) * pct;
    const lo = Math.floor(idx);
    const hi = Math.ceil(idx);
    if (lo === hi) return sorted[lo];
    return this.lerp(sorted[lo], sorted[hi], idx - lo);
  },

  factorial(n) {
    const num = Math.floor(n);
    if (num < 0) throw new Error('Factorial is undefined for negative numbers');
    let res = 1;
    for (let i = 2; i <= num; i++) res *= i;
    return res;
  },

  gcd(a, b) {
    let x = Math.abs(Math.trunc(a));
    let y = Math.abs(Math.trunc(b));
    while (y !== 0) {
      [x, y] = [y, x % y];
    }
    return x;
  },

  lcm(a, b) {
    if (a === 0 || b === 0) return 0;
    return Math.abs(Math.trunc(a) * Math.trunc(b)) / this.gcd(a, b);
  },

  isPrime(n) {
    const num = Math.trunc(n);
    if (num <= 1) return false;
    if (num <= 3) return true;
    if (num % 2 === 0 || num % 3 === 0) return false;
    for (let i = 5; i * i <= num; i += 6) {
      if (num % i === 0 || num % (i + 2) === 0) return false;
    }
    return true;
  },

  degToRad: (deg) => (deg * Math.PI) / 180,
  radToDeg: (rad) => (rad * 180) / Math.PI,

  distance(x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
  },
};