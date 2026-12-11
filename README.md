# Utils (`v3.0.0`)

A zero-dependency, modular JavaScript utility toolkit for browsers and Node.js covering text processing, encoding, Web Crypto encryption & hashing, HTTP networking & interception, DOM manipulation, storage, IndexedDB, files/CSV, events, input handling, navigation, iframes, and code obfuscation/deobfuscation.

---

## Bundles & Installation

### 1. Browser via jsDelivr CDN (Global `window.Utils`)

```html
<!-- Minified UMD/IIFE bundle (recommended for <script> tags) -->
<script src="[https://cdn.jsdelivr.net/gh/Cqmbo1/utils@main/dist/main.min.js](https://cdn.jsdelivr.net/gh/Cqmbo1/utils@main/dist/main.min.js)"></script>
<script>
  console.log(Utils.version); // "3.0.0"
  console.log(Utils.text.slugify('Hello World!')); // "hello-world"
</script>
```

Unminified bundle for debugging:

```html
<script src="[https://cdn.jsdelivr.net/gh/Cqmbo1/utils@main/dist/main.js](https://cdn.jsdelivr.net/gh/Cqmbo1/utils@main/dist/main.js)"></script>
```

### 2. Browser ES Module (`import`)

```html
<script type="module">
  import Utils, { text, hashing, network } from '[https://cdn.jsdelivr.net/gh/Cqmbo1/utils@main/dist/main.esm.min.js](https://cdn.jsdelivr.net/gh/Cqmbo1/utils@main/dist/main.esm.min.js)';

  console.log(text.camelCase('hello-world')); // "helloWorld"
  console.log(await hashing.sha256('hello'));
</script>
```

### 3. Node.js (CommonJS & ESM)

```js
// CommonJS
const Utils = require('./dist/main.js');
console.log(Utils.math.clamp(15, 0, 10)); // 10
```

```js
// ES Modules (bundled or direct source)
import Utils, { crypto, collection } from './dist/main.esm.min.js';
// or: import Utils from './src/index.js';
```

### Build Outputs

| File | Format | Minified | Best For |
| :--- | :--- | :--- | :--- |
| `dist/main.js` | UMD / IIFE | No | Debugging in browser `<script>` or Node `require()` |
| `dist/main.min.js` | UMD / IIFE | Yes | Production browser `<script>` via CDN |
| `dist/main.esm.min.js` | ES Module | Yes | Modern `import` in browsers, bundlers, and Node ESM |

---

## Configuration

Global runtime configuration is exposed at the root of `Utils`:

```js
// Read current config
console.log(Utils.CONFIG);

// Subscribe to updates
const unsubscribe = Utils.onConfigChange((next, prev) => {
  console.log('Config changed:', next);
});

// Update config values
Utils.updateConfig({ debug: true });

unsubscribe();
```

---

## Module Reference & Examples

Every module is accessible both on `Utils.<module>` (and `Utils.core.<module>` for core modules) and as a named ESM export.

### Text (`Utils.text`)

Case conversion, slugification, whitespace normalization, HTML escaping, templating, fuzzy matching, and masking.

```js
const { text } = Utils;

text.camelCase('hello_world-test');          // "helloWorldTest"
text.pascalCase('hello_world');              // "HelloWorld"
text.kebabCase('helloWorld');                // "hello-world"
text.snakeCase('helloWorld');                // "hello_world"
text.constantCase('apiBaseUrl');             // "API_BASE_URL"
text.titleCase('the quick brown fox');       // "The Quick Brown Fox"
text.slugify('Café & Résumé 2026!');         // "cafe-resume-2026"
text.truncate('Long description here', 12, { wordBoundary: true }); // "Long..."
text.escapeHtml('<b>Hi</b>');                // "&lt;b&gt;Hi&lt;/b&gt;"
text.stripHtml('<p>Hello <b>World</b></p>'); // "Hello World"
text.template('Hello {{user.name}}!', { user: { name: 'Ada' } }); // "Hello Ada!"
text.levenshtein('kitten', 'sitting');       // 3
text.similarity('kitten', 'sitting');        // 0.5714...
text.mask('4111111111114242', { visibleStart: 0, visibleEnd: 4 }); // "************4242"
text.randomString(12, { secure: true });
```

### Encoding (`Utils.encode`)

UTF-8, Base64, Base64URL, Hex, URL/query string encoding, HTML entities, JWT inspection, and circular-safe JSON.

```js
const { encode } = Utils;

const b64 = encode.base64Encode('Hello 🌐');
encode.base64Decode(b64);                    // "Hello 🌐"

const b64url = encode.base64UrlEncode('token/data+1');
encode.base64UrlDecode(b64url);              // "token/data+1"

const hex = encode.hexEncode('ABC');         // "414243"
encode.hexDecode(hex);                       // "ABC"

encode.queryEncode({ page: 2, tag: ['js', 'web'] }); // "page=2&tag=js&tag=web"
encode.queryDecode('?page=2&tag=js&tag=web');        // { page: "2", tag: ["js", "web"] }

encode.jwtDecode('eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.sig');
// { header: { alg: "HS256" }, payload: { sub: "123" }, signature: "sig" }

encode.jsonSafeParse('{bad json}', {});      // {}
encode.jsonSafeStringify(circularObj);       // replaces cycles with "[Circular]"
```

### Hashing (`Utils.hashing`)

Web Crypto API digest, HMAC, and constant-time comparison helpers.

> **Note:** In browsers, `crypto.subtle` requires a secure context (`https://` or `http://localhost`).

```js
const { hashing } = Utils;

const digest = await hashing.sha256('hello');
// "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824"

const sha512 = await hashing.sha512('hello');
const custom = await hashing.digest('hello', 'SHA-256');
const sig    = await hashing.hmac('payload', 'secret-key');

await hashing.verify('hello', digest);       // true
hashing.compare(digest, digest);             // true (timing-safe)
```

### Cryptography (`Utils.crypto`)

AES-256-GCM authenticated encryption/decryption (PBKDF2 key derivation), CSPRNG numbers, IDs, and UUID v4.

```js
const { crypto } = Utils;

const encrypted = await crypto.encrypt('secret-payload', 'my-password');
const decrypted = await crypto.decrypt(encrypted, 'my-password'); // "secret-payload"

crypto.uuid();                                              // e.g. "550e8400-e29b-41d4-..."
crypto.randomId(16);                                        // 16-char random ID
crypto.randomNumber(1, 100, { integer: true, secure: true });
```

### Async Utilities (`Utils.async` / `Utils.asyncUtils`)

Timing, rate-limiting, timeouts, exponential-backoff retries, and concurrency pools.

```js
const { async: asyncUtils } = Utils;

await asyncUtils.sleep(250);

const onSearch = asyncUtils.debounce((q) => console.log('Searching:', q), 300);
const onScroll = asyncUtils.throttle(() => console.log('Scrolled'), 100);

const data = await asyncUtils.withTimeout(fetch('/api/slow'), 3000);

const res = await asyncUtils.retry(() => fetch('/api/flaky'), {
  attempts: 3,
  delay: 200,
  backoff: 2,
});

const results = await asyncUtils.pool(
  [1, 2, 3, 4, 5],
  async (id) => id * 10,
  2 // max 2 concurrent tasks
);
```

### Collections (`Utils.collection`)

Immutable array and object utilities, deep cloning/merging/equality, and dot-path accessors.

```js
const { collection } = Utils;

collection.unique([1, 2, 2, 3]);                        // [1, 2, 3]
collection.chunk([1, 2, 3, 4, 5], 2);                   // [[1, 2], [3, 4], [5]]
collection.groupBy([{ role: 'a' }, { role: 'b' }], 'role');
collection.shuffle([1, 2, 3, 4]);

const clone = collection.deepClone({ a: { b: [1, 2] } });
collection.deepEqual({ a: 1 }, { a: 1 });               // true
collection.deepMerge({ a: { x: 1 } }, { a: { y: 2 } }); // { a: { x: 1, y: 2 } }

const obj = { user: { profile: { name: 'Sam' } } };
collection.getPath(obj, 'user.profile.name');           // "Sam"
collection.setPath(obj, 'user.profile.role', 'admin');
collection.pick({ a: 1, b: 2, c: 3 }, ['a', 'c']);      // { a: 1, c: 3 }
collection.omit({ a: 1, b: 2, c: 3 }, ['b']);           // { a: 1, c: 3 }
```

### Logic (`Utils.logic`)

Functional pipelines, pattern matching, predicate combinators, and rule evaluation.

```js
const { logic } = Utils;

const process = logic.pipe(
  (x) => x.trim(),
  (x) => x.toLowerCase(),
  (x) => `id_${x}`
);
process('  USER42  '); // "id_user42"
```

### Network (`Utils.network`)

Fluent `FetchBuilder`, reusable `createHttpClient`, URL manipulation, HTTP status helpers, and `fetch`/XHR interception & mocking.

```js
const { network } = Utils;

// HTTP status helpers
network.httpStatus.describe(429);         // "Too Many Requests"
network.httpStatus.isRetryable(503);      // true
network.httpStatus.getCategory(201);      // "success"

// URL helpers
network.url.join('[https://api.example.com/](https://api.example.com/)', '/v1/', 'users');
// "[https://api.example.com/v1/users](https://api.example.com/v1/users)"
network.url.setParams('/search?q=old', { q: 'new', page: 2 });
// "/search?q=new&page=2"

// Fluent FetchBuilder
const user = await network.fetchBuilder('[https://api.example.com/users](https://api.example.com/users)')
  .post()
  .auth('my-jwt-token')
  .query({ notify: true })
  .json({ name: 'Ada' })
  .timeout(5000)
  .retries(2)
  .asJson();

// Reusable HTTP client with hooks
const api = network.createHttpClient({
  baseURL: '[https://api.example.com](https://api.example.com)',
  timeout: 5000,
  retries: 2,
});
api.useRequest((ctx) => {
  ctx.init.headers.set('X-Client', 'Utils/3.0.0');
  return ctx;
});
const items = await api.get('/items', { query: { limit: 10 } });

// Fetch/XHR Interceptor & Mock Responses
const interceptor = network.createNetworkInterceptor({ fetch: true, xhr: false });
interceptor.mock(/\/api\/ping$/, { ok: true, ts: Date.now() }, { status: 200 });
interceptor.enable();

const ping = await network.fetchJson('/api/ping'); // { ok: true, ts: ... }
interceptor.disable();
```

### Files & CSV (`Utils.files`)

Browser file downloads, `FileReader` wrappers, native file picker, Base64/Blob conversion, and RFC-4180 CSV parsing/serialization.

```js
const { files } = Utils;

// CSV parsing & serialization
const rows = files.parseCsv('name,score\n"Ada, L.",99\nAlan,95');
const csv  = files.toCsv(rows);

// Downloads (Browser)
files.downloadJson({ hello: 'world' }, 'export.json');
files.downloadCsv(rows, 'scores.csv');

// Native file picker (Browser)
const picked = await files.pickFiles({ accept: '.json,.csv', multiple: true });

// Conversions & path helpers
const blob = files.base64ToBlob('SGVsbG8=', 'text/plain');
const b64  = await files.blobToBase64(blob);
files.formatBytes(1536000);               // "1.46 MB"
files.getExtension('archive.tar.gz');     // "gz"
files.sanitizeFilename('report:2026?.pdf'); // "report_2026_.pdf"
```

### Storage & Cookies (`Utils.storage`, `Utils.cookies`)

JSON-serialized `localStorage`/`sessionStorage` with TTL expiration, namespaces, cross-tab listeners, memory fallback, and cookie management.

```js
const { storage, cookies } = Utils;

// Local storage with optional TTL (milliseconds)
storage.set('token', { id: 42 }, { ttl: 60_000 });
storage.get('token');                     // { id: 42 }

// Namespaced storage
const appStore = storage.createNamespace('myapp');
appStore.set('theme', 'dark');
appStore.keys();                          // ["theme"]

// Cross-tab updates
const stop = storage.onChange((change) => console.log(change), { prefix: 'myapp' });

// Cookies
cookies.set('consent', 'accepted', { days: 30, sameSite: 'Lax' });
cookies.get('consent');                   // "accepted"
cookies.remove('consent');
```

### IndexedDB (`Utils.idb`)

Promise-based IndexedDB wrapper with both zero-config KV helpers and declarative multi-store schemas.

```js
const { idb } = Utils;

// Zero-config KV store
await idb.set('profile', { name: 'Ada', visits: 1 });
const profile = await idb.get('profile');
await idb.remove('profile');

// Custom database with indexes
const db = await idb.openDB('MyAppDB', 1, [
  { name: 'notes', keyPath: 'id', autoIncrement: true, indexes: [{ name: 'tag' }] },
]);
await db.store('notes').add({ tag: 'work', text: 'Ship v3.0.0' });
const allNotes = await db.store('notes').getAll();
db.close();
```

### Events (`Utils.events`)

Pub/sub `EventEmitter` (with wildcards, async emit, and `waitFor`) plus DOM event delegation and `CustomEvent` dispatching.

```js
const { events } = Utils;

const bus = events.createEventBus();
const off = bus.on('user:login', (u) => console.log('Logged in:', u));
bus.on('*', (name, payload) => console.log('Wildcard:', name, payload));
bus.emit('user:login', { id: 1 });
off();

// DOM event delegation
const unbind = events.delegate(document.body, 'click', 'button[data-action]', (e, btn) => {
  console.log('Clicked:', btn.dataset.action);
});
```

### Input (`Utils.input`)

Cross-platform keyboard shortcuts (`mod+k`), active key tracking, clipboard copy/read, form serialization/filling, outside-click detection, and modal focus trapping.

```js
const { input } = Utils;

const offShortcut = input.onShortcut('mod+k', () => console.log('Open palette'));
await input.copyText('Copied to clipboard!');

const values = input.serializeForm(document.querySelector('form'));
input.fillForm(document.querySelector('form'), { email: 'ada@example.com' });

const untrap = input.trapFocus(document.querySelector('#modal'));
const stopOutside = input.onOutsideClick(document.querySelector('#menu'), () => console.log('Close'));
```

### DOM (`Utils.dom`)

Element querying, declarative creation, class/style/attribute helpers, visibility checks, observers, and style/script injection.

```js
const { dom } = Utils;

const card = dom.create(
  'div',
  { class: ['card', 'active'], style: { padding: '12px' }, dataset: { id: 7 } },
  dom.create('strong', { text: 'Hello DOM' })
);

document.body.appendChild(card);
dom.inViewport(card);                     // true
const el = await dom.waitForElement('#late-element', { timeout: 3000 });
dom.injectStyle('.card { border: 1px solid #333; }', { id: 'card-styles' });
```

### Navigation (`Utils.nav`)

History API state management, query/hash syncing, SPA route change subscription, safe tab opening, and scrolling.

```js
const { nav } = Utils;

nav.setParams({ tab: 'overview' }, { replace: true });
nav.getParam('tab');                      // "overview"
nav.setHash('section-2', { replace: true });

const unsub = nav.onRouteChange(({ from, to, params, hash }) => {
  console.log('Route changed:', from, '->', to, params, hash);
});
```

### Time (`Utils.time`)

Token-based date formatting, calendar math, relative times (`Intl.RelativeTimeFormat`), duration parsing/formatting, and high-resolution stopwatches.

```js
const { time } = Utils;

time.format(Date.now(), 'YYYY-MM-DD HH:mm:ss');
time.add(Date.now(), 7, 'days');
time.diff('2026-12-31', '2026-12-01', 'days');   // 30
time.relative(Date.now() - 120_000);             // "2 minutes ago"
time.parseDuration('1h 30m 15s');                // 5415000
time.formatDuration(5415000);                    // "1h 30m 15s"

const sw = time.stopwatch();
sw.lap('step-1');
console.log(sw.elapsed());
```

### Math (`Utils.math`)

Range clamping, interpolation, rounding, descriptive statistics, percentiles, number theory, and geometry.

```js
const { math } = Utils;

math.clamp(120, 0, 100);                  // 100
math.lerp(0, 50, 0.25);                   // 12.5
math.remap(5, 0, 10, 0, 100);             // 50
math.mean([10, 20, 30]);                  // 20
math.median([1, 3, 9, 100]);              // 6
math.percentile([10, 20, 30, 40, 50], 90);// 46
math.stdDev([2, 4, 4, 4, 5, 5, 7, 9]);    // 2
math.gcd(48, 18);                         // 6
math.isPrime(97);                         // true
```

### Regex (`Utils.regex`)

Prebuilt validation patterns, safe escaping, global group extraction, and reusable matchers.

```js
const { regex } = Utils;

regex.isEmail('dev@example.com');         // true
regex.isUrl('[https://example.com/a](https://example.com/a)');     // true
regex.isSemver('3.0.0');                  // true
regex.extractAll('a1 b22 c333', /\d+/g);  // ["1", "22", "333"]
regex.extractGroups('v1.2 v3.4', /v(?<maj>\d+)\.(?<min>\d+)/g);
```

### Iframe (`Utils.iframe`)

Secure iframe creation, loading promises, structured `postMessage` events, bidirectional RPC bridges, and same-origin auto-resizing.

```js
const { iframe } = Utils;

const frame = await iframe.inject(document.body, {
  srcdoc: '<script>window.addEventListener("message", e => console.log(e.data));</script>',
  sandbox: ['allow-scripts'],
});

const bridge = iframe.createBridge(frame);
bridge.emit('ping', { ts: Date.now() });
```

### External Libraries, Obfuscation & Deobfuscation

- **`Utils.libs`**: Dynamic external library loader for browser environments.
- **`Utils.obfuscation`**: JavaScript obfuscation utilities bundled directly in `dist/`.
- **`Utils.deobfuscation`**: Slim lazy-loader that fetches the full deobfuscator on demand from `Cqmbo1/deobfuscate@main` to keep core bundles lightweight.

---

## Interactive Playground (`test.html`)

This repository includes a public interactive test page (`test.html`) with live controls, input boxes, and clickable buttons for every module—plus a one-click **Run All Automated Tests** runner.

Run locally:

```bash
npx serve -l 8080 .
# or: python3 -m http.server 8080
```

Then open `http://localhost:8080/test.html` in your browser (or visit your GitHub Pages URL).

---

## Building & Testing

### Build All Bundles

```bash
npm install
npm run build
```

Outputs `dist/main.js`, `dist/main.min.js`, and `dist/main.esm.min.js` using `esbuild` (`build.mjs`).

### Automated Node.js Smoke Test

Verify both CommonJS (`dist/main.js`) and ESM (`dist/main.esm.min.js`) builds in Node.js:

```bash
node -e "const U = require('./dist/main.js'); console.log('CJS OK:', U.version, Object.keys(U).length, 'exports');"
node --input-type=module -e "import U from './dist/main.esm.min.js'; console.log('ESM OK:', U.version, U.text.slugify('Hello World'));"
```

Full assertion script (`smoke-test.mjs`):

```js
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

async function verify(label, mod) {
  const U = mod.default ?? mod.Utils ?? mod;
  assert.equal(U.version, '3.0.0');
  assert.equal(U.text.slugify('Hello World!'), 'hello-world');
  assert.equal(U.math.clamp(15, 0, 10), 10);
  assert.deepEqual(U.collection.unique([1, 2, 2, 3]), [1, 2, 3]);
  assert.equal(U.network.url.join('[https://a.test](https://a.test)', '/v1/', 'ok'), '[https://a.test/v1/ok](https://a.test/v1/ok)');

  const digest = await U.hashing.sha256('test');
  assert.equal(digest.length, 64);
  assert.equal(await U.hashing.verify('test', digest), true);

  const cipher = await U.crypto.encrypt('secret', 'pass123');
  assert.equal(await U.crypto.decrypt(cipher, 'pass123'), 'secret');

  console.log(`PASS: ${label}`);
}

await verify('dist/main.js (CJS)', require('./dist/main.js'));
await verify('dist/main.esm.min.js (ESM)', await import('./dist/main.esm.min.js'));
```

### Purging jsDelivr Cache After Pushing

After pushing new builds to `main`, purge the jsDelivr CDN cache:

- `https://purge.jsdelivr.net/gh/Cqmbo1/utils@main/dist/main.js`
- `https://purge.jsdelivr.net/gh/Cqmbo1/utils@main/dist/main.min.js`
- `https://purge.jsdelivr.net/gh/Cqmbo1/utils@main/dist/main.esm.min.js`

---

## Project Structure

```text
utils/
├── build.mjs               # esbuild configuration (UMD + ESM bundles)
├── package.json            # Package metadata and scripts
├── README.md               # Documentation
├── test.html               # Public interactive playground & test suite
├── dist/                   # Prebuilt CDN-ready bundles
│   ├── main.js
│   ├── main.min.js
│   └── main.esm.min.js
└── src/
    ├── index.js            # Root entry & Utils namespace
    ├── internal.js         # Shared config & low-level helpers
    ├── core/               # Core utility modules
    ├── hashing/            # SHA-256, SHA-512, HMAC, verify/compare
    ├── network/            # FetchBuilder, HttpClient, URL, interceptor
    ├── obfuscation/        # JS obfuscation modules
    └── deobfuscation/      # Lazy-loaded deobfuscation bridge
```