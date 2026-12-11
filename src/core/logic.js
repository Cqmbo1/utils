import { collection } from './collection.js';

export const logic = {
  and: (...preds) => (...args) => preds.every((p) => p(...args)),
  or: (...preds) => (...args) => preds.some((p) => p(...args)),
  not: (pred) => (...args) => !pred(...args),
  xor: (a, b) => (...args) => Boolean(a(...args)) !== Boolean(b(...args)),
  pipe: (...fns) => (init) => fns.reduce((acc, fn) => fn(acc), init),
  compose: (...fns) => (init) => fns.reduceRight((acc, fn) => fn(acc), init),

  match(value, cases, fallback = undefined) {
    for (const [matcher, outcome] of cases) {
      const matched =
        typeof matcher === 'function'
          ? matcher(value)
          : matcher instanceof RegExp
            ? typeof value === 'string' && matcher.test(value)
            : Object.is(value, matcher);
      if (matched) return typeof outcome === 'function' ? outcome(value) : outcome;
    }
    return typeof fallback === 'function' ? fallback(value) : fallback;
  },

  evaluateRule(context, rule) {
    if (typeof rule === 'function') return Boolean(rule(context));
    if (rule.all) return rule.all.every((r) => this.evaluateRule(context, r));
    if (rule.any) return rule.any.some((r) => this.evaluateRule(context, r));
    if (rule.none) return !rule.none.some((r) => this.evaluateRule(context, r));

    const actual = collection.getPath(context, rule.path);
    const expected = rule.value;
    const ops = {
      '===': (a, b) => a === b,
      '!==': (a, b) => a !== b,
      '>': (a, b) => a > b,
      '>=': (a, b) => a >= b,
      '<': (a, b) => a < b,
      '<=': (a, b) => a <= b,
      in: (a, b) => Array.isArray(b) && b.includes(a),
      includes: (a, b) => (Array.isArray(a) || typeof a === 'string') && a.includes(b),
      matches: (a, b) => (b instanceof RegExp ? b : new RegExp(b)).test(String(a)),
      exists: (a) => a !== undefined && a !== null,
    };
    if (!ops[rule.op]) throw new Error(`Unsupported rule operator: "${rule.op}"`);
    return ops[rule.op](actual, expected);
  },

  runRuleEngine(context, rules) {
    const results = [];
    for (const rule of rules) {
      if (this.evaluateRule(context, rule.when)) {
        const output = typeof rule.then === 'function' ? rule.then(context) : rule.then;
        results.push({ name: rule.name, output });
        if (rule.stopOnMatch) break;
      }
    }
    return results;
  },
};