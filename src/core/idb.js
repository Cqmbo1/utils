function requireIndexedDB() {
  if (typeof globalThis.indexedDB === 'undefined') {
    throw new Error('IndexedDB is not available in this environment.');
  }
  return globalThis.indexedDB;
}

function promisifyRequest(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function promisifyTransaction(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'));
  });
}

function applyDeclarativeSchema(db, stores) {
  const list = Array.isArray(stores) ? stores : [stores];
  for (const def of list) {
    const spec = typeof def === 'string' ? { name: def } : def;
    if (!spec?.name) continue;
    const store = db.objectStoreNames.contains(spec.name)
      ? null
      : db.createObjectStore(spec.name, {
          ...(spec.keyPath !== undefined ? { keyPath: spec.keyPath } : {}),
          ...(spec.autoIncrement !== undefined ? { autoIncrement: spec.autoIncrement } : {}),
        });
    if (store && Array.isArray(spec.indexes)) {
      for (const idx of spec.indexes) {
        if (!store.indexNames.contains(idx.name)) {
          store.createIndex(idx.name, idx.keyPath ?? idx.name, idx.options || {});
        }
      }
    }
  }
}

export async function openDB(name, version = 1, upgradeOrStores = null) {
  const factory = requireIndexedDB();

  const db = await new Promise((resolve, reject) => {
    const req = factory.open(name, version);
    req.onupgradeneeded = (event) => {
      const database = req.result;
      if (typeof upgradeOrStores === 'function') {
        upgradeOrStores(database, event.oldVersion, event.newVersion, req.transaction);
      } else if (upgradeOrStores) {
        applyDeclarativeSchema(database, upgradeOrStores);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error(`IndexedDB "${name}" upgrade blocked by another open connection.`));
  });

  function storeHandle(storeName) {
    return {
      async get(key) {
        const tx = db.transaction(storeName, 'readonly');
        return promisifyRequest(tx.objectStore(storeName).get(key));
      },

      async getAll(query, count) {
        const tx = db.transaction(storeName, 'readonly');
        return promisifyRequest(tx.objectStore(storeName).getAll(query, count));
      },

      async keys(query, count) {
        const tx = db.transaction(storeName, 'readonly');
        return promisifyRequest(tx.objectStore(storeName).getAllKeys(query, count));
      },

      async count(query) {
        const tx = db.transaction(storeName, 'readonly');
        return promisifyRequest(tx.objectStore(storeName).count(query));
      },

      async set(value, key) {
        const tx = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        const req = key !== undefined ? store.put(value, key) : store.put(value);
        const [result] = await Promise.all([promisifyRequest(req), promisifyTransaction(tx)]);
        return result;
      },

      put(value, key) {
        return this.set(value, key);
      },

      async add(value, key) {
        const tx = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        const req = key !== undefined ? store.add(value, key) : store.add(value);
        const [result] = await Promise.all([promisifyRequest(req), promisifyTransaction(tx)]);
        return result;
      },

      async delete(key) {
        const tx = db.transaction(storeName, 'readwrite');
        const req = tx.objectStore(storeName).delete(key);
        await Promise.all([promisifyRequest(req), promisifyTransaction(tx)]);
      },

      remove(key) {
        return this.delete(key);
      },

      async clear() {
        const tx = db.transaction(storeName, 'readwrite');
        const req = tx.objectStore(storeName).clear();
        await Promise.all([promisifyRequest(req), promisifyTransaction(tx)]);
      },

      async getByIndex(indexName, query, { all = false, count } = {}) {
        const tx = db.transaction(storeName, 'readonly');
        const index = tx.objectStore(storeName).index(indexName);
        return promisifyRequest(all ? index.getAll(query, count) : index.get(query));
      },
    };
  }

  return {
    raw: db,
    name: db.name,
    version: db.version,
    store: storeHandle,

    async transaction(storeNames, mode, fn) {
      const tx = db.transaction(storeNames, mode);
      const result = await fn(tx);
      await promisifyTransaction(tx);
      return result;
    },

    close() {
      db.close();
    },
  };
}

export function deleteDB(name) {
  const factory = requireIndexedDB();
  return new Promise((resolve, reject) => {
    const req = factory.deleteDatabase(name);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error(`Deleting IndexedDB "${name}" is blocked.`));
  });
}

let defaultKvPromise = null;
function getDefaultKvStore() {
  if (!defaultKvPromise) {
    defaultKvPromise = openDB('__cqmbo_utils_kv__', 1, ['kv']).then((db) => db.store('kv'));
  }
  return defaultKvPromise;
}

export const idb = {
  openDB,
  deleteDB,

  /** Zero-config key-value helpers backed by a default IndexedDB store */
  async get(key, fallback = undefined) {
    const store = await getDefaultKvStore();
    const val = await store.get(key);
    return val === undefined ? fallback : val;
  },

  async set(key, value) {
    const store = await getDefaultKvStore();
    return store.set(value, key);
  },

  async remove(key) {
    const store = await getDefaultKvStore();
    return store.delete(key);
  },

  async clear() {
    const store = await getDefaultKvStore();
    return store.clear();
  },

  async keys() {
    const store = await getDefaultKvStore();
    return store.keys();
  },

  async entries() {
    const store = await getDefaultKvStore();
    const [keys, values] = await Promise.all([store.keys(), store.getAll()]);
    return keys.map((k, i) => [k, values[i]]);
  },
};