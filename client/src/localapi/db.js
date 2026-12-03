/**
 * 浏览器端 SQLite 数据层。
 *
 * 与 server/db/database.js 保持相同的 prepare().all()/.get()/.run() 接口，
 * 但数据库文件通过 fetch 获取，写入结果存到 localStorage（刷新后仍在）。
 *
 * sql.js 在运行时以 <script> 动态注入（而不是交给打包器），
 * 这样 emscripten 胶水代码不需要被打包器处理，兼容性最好。
 */
// eslint-disable-next-line no-undef
const BASE = (import.meta.env && import.meta.env.BASE_URL) || '/';
const DB_URL = `${BASE}data/jingzhou.db`;
const STORAGE_KEY = 'jingzhou_local_db_v1';

let raw = null;

/** /images/xxx -> /<base>/images/xxx，让静态资源在子路径下也能加载 */
function resolveAsset(v) {
  if (typeof v !== 'string') return v;
  if (v.startsWith('/images/')) return BASE + v.slice(1);
  return v;
}

function deepResolve(value) {
  if (typeof value === 'string') return resolveAsset(value);
  if (Array.isArray(value)) return value.map(deepResolve);
  if (value && typeof value === 'object') {
    for (const k of Object.keys(value)) value[k] = deepResolve(value[k]);
    return value;
  }
  return value;
}

function toBase64(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function fromBase64(text) {
  const binary = atob(text);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/** 把内存数据库写回 localStorage；失败（例如超配额）不影响使用 */
function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, toBase64(raw.export()));
  } catch (e) {
    console.warn('[localapi] 本地持久化失败，本次修改仅保留在内存中:', e.message);
  }
}

function normalize(params) {
  return params.map((v) => (v === undefined ? null : v));
}

function prepare(sql) {
  return {
    all(...params) {
      const stmt = raw.prepare(sql);
      try {
        if (params.length) stmt.bind(normalize(params));
        const rows = [];
        while (stmt.step()) rows.push(deepResolve(stmt.getAsObject()));
        return rows;
      } finally {
        stmt.free();
      }
    },

    get(...params) {
      const stmt = raw.prepare(sql);
      try {
        if (params.length) stmt.bind(normalize(params));
        return stmt.step() ? deepResolve(stmt.getAsObject()) : undefined;
      } finally {
        stmt.free();
      }
    },

    run(...params) {
      const stmt = raw.prepare(sql);
      try {
        if (params.length) stmt.bind(normalize(params));
        stmt.step();
      } finally {
        stmt.free();
      }
      const changes = raw.getRowsModified();
      const res = raw.exec('SELECT last_insert_rowid() AS id');
      const lastInsertRowid =
        res.length && res[0].values.length ? res[0].values[0][0] : undefined;
      persist();
      return { changes, lastInsertRowid };
    },
  };
}

function exec(sql) {
  raw.exec(sql);
  persist();
}

function pragma(str) {
  try {
    raw.exec(`PRAGMA ${str}`);
  } catch (e) {
    /* 忽略不支持的 pragma */
  }
}

/** 动态注入脚本（用于加载 sql.js 的 UMD 构建） */
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-src="${src}"]`);
    if (existing) {
      existing.addEventListener('load', resolve);
      existing.addEventListener('error', reject);
      return;
    }
    const el = document.createElement('script');
    el.src = src;
    el.async = true;
    el.dataset.src = src;
    el.onload = resolve;
    el.onerror = () => reject(new Error(`脚本加载失败: ${src}`));
    document.head.appendChild(el);
  });
}

/** 初始化：优先用 localStorage 里的快照，否则拉取打包好的数据库文件 */
const ready = (async () => {
  if (typeof window === 'undefined') return;

  if (typeof window.initSqlJs !== 'function') {
    await loadScript(`${BASE}vendor/sql-wasm.js`);
  }
  if (typeof window.initSqlJs !== 'function') {
    throw new Error('sql.js 未加载：请检查 vendor/sql-wasm.js 是否存在');
  }

  const SQL = await window.initSqlJs({
    locateFile: (file) => `${BASE}vendor/${file}`,
  });

  const cached = (() => {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  })();

  if (cached) {
    try {
      raw = new SQL.Database(fromBase64(cached));
    } catch (e) {
      console.warn('[localapi] 本地缓存损坏，回退到内置数据库', e);
      raw = null;
    }
  }

  if (!raw) {
    const res = await fetch(DB_URL);
    if (!res.ok) throw new Error(`数据库加载失败: HTTP ${res.status}`);
    const buf = new Uint8Array(await res.arrayBuffer());
    raw = new SQL.Database(buf);
  }

  pragma('foreign_keys = ON');
  console.log('[localapi] 浏览器端 SQLite 已就绪');
})();

/** 清空本地修改，恢复成内置数据库 */
export async function resetLocalData() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    /* 忽略 */
  }
  location.reload();
}

const db = { ready, prepare, exec, pragma };
export default db;
