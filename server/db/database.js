/**
 * SQLite 数据访问层
 *
 * 使用 sql.js（纯 WebAssembly 实现，无需原生编译 / node-gyp），
 * 对外暴露与 better-sqlite3 兼容的 prepare().all() / .get() / .run() 接口，
 * 因此业务路由（routes/*.js）与种子脚本（db/init.js）无需任何改动。
 *
 * 注意：sql.js 在内存中操作数据库，每次写入后会将数据导出回 jingzhou.db 文件。
 */
const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const dbPath = path.join(__dirname, 'jingzhou.db');

let SQL = null;
let raw = null; // sql.js 的 Database 实例

/** 将内存中的数据库导出写回磁盘 */
function persist() {
  try {
    fs.writeFileSync(dbPath, Buffer.from(raw.export()));
  } catch (e) {
    console.error('[db] 持久化失败:', e.message);
  }
}

/** undefined -> null，避免 sql.js 绑定报错 */
function normalize(params) {
  return params.map((v) => (v === undefined ? null : v));
}

const SCHEMA = `
  -- 内容表（文旅景点、美食、资讯等）
  CREATE TABLE IF NOT EXISTS content (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    tags TEXT,
    description TEXT,
    detail TEXT,
    image TEXT,
    location TEXT,
    address TEXT,
    price TEXT,
    open_time TEXT,
    rating REAL DEFAULT 4.0,
    lat REAL,                       /* 纬度（GCJ-02），用于定位推荐与路线规划 */
    lng REAL,                       /* 经度（GCJ-02） */
    view_count INTEGER DEFAULT 0,
    like_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- 用户表
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nickname TEXT,
    identity_type TEXT,
    age_range TEXT,
    interests TEXT,
    city TEXT DEFAULT '荆州',
    district TEXT,
    school TEXT,
    major TEXT,
    grade TEXT,
    occupation TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- 用户行为表
  CREATE TABLE IF NOT EXISTS user_actions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    content_id INTEGER NOT NULL,
    action_type TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (content_id) REFERENCES content(id)
  );

  -- 评论区（source: user=真实用户提交 | digest=综合公开点评整理的预置内容）
  CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    content_id INTEGER NOT NULL,
    user_id INTEGER,
    nickname TEXT NOT NULL,
    avatar TEXT DEFAULT '🙂',
    rating REAL DEFAULT 5.0,
    content TEXT NOT NULL,
    likes INTEGER DEFAULT 0,
    source TEXT DEFAULT 'user',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (content_id) REFERENCES content(id)
  );

  -- 创建索引（如果不存在）
  CREATE INDEX IF NOT EXISTS idx_content_category ON content(category);
  CREATE INDEX IF NOT EXISTS idx_user_actions_user ON user_actions(user_id);
  CREATE INDEX IF NOT EXISTS idx_user_actions_content ON user_actions(content_id);
  CREATE INDEX IF NOT EXISTS idx_comments_content ON comments(content_id);
`;

/**
 * 兼容 better-sqlite3 的 prepare 接口
 * @param {string} sql SQL 语句
 */
function prepare(sql) {
  return {
    all(...params) {
      const stmt = raw.prepare(sql);
      try {
        if (params.length) stmt.bind(normalize(params));
        const rows = [];
        while (stmt.step()) rows.push(stmt.getAsObject());
        return rows;
      } finally {
        stmt.free();
      }
    },

    get(...params) {
      const stmt = raw.prepare(sql);
      try {
        if (params.length) stmt.bind(normalize(params));
        return stmt.step() ? stmt.getAsObject() : undefined;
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
    }
  };
}

/** 执行多条 SQL（用于建表） */
function exec(sql) {
  raw.exec(sql);
  persist();
}

/** 执行 PRAGMA 设置 */
function pragma(str) {
  try {
    raw.exec(`PRAGMA ${str}`);
  } catch (e) {
    /* 忽略不支持的 pragma */
  }
}

/**
 * 幂等迁移：确保 content 表具备 lat / lng 列，并补齐历史数据的坐标。
 *
 * 之所以需要迁移而不是重建库：线上已是老库，直接跑 init.js 会重复插入数据。
 * 这里只做「加列 + 按标题回填」，可反复执行，不会破坏既有数据。
 */
function migrateGeo() {
  const info = raw.exec('PRAGMA table_info(content)');
  const columns = info.length ? info[0].values.map((r) => r[1]) : [];

  if (!columns.includes('lat')) raw.exec('ALTER TABLE content ADD COLUMN lat REAL');
  if (!columns.includes('lng')) raw.exec('ALTER TABLE content ADD COLUMN lng REAL');

  const coords = require('./geo-coords');
  let fixed = 0;

  const rows = raw.exec('SELECT id, title, lat, lng FROM content');
  if (rows.length) {
    for (const [id, title, lat, lng] of rows[0].values) {
      // geo-coords.js 是坐标的唯一数据源：每次启动都对齐一次，
      // 这样修正坐标表后无需手工改库，云端重建库也能拿到同一份坐标。
      const c = coords[title];
      if (!c) continue;
      const same =
        typeof lat === 'number' && typeof lng === 'number' &&
        Math.abs(lat - c[0]) < 1e-6 && Math.abs(lng - c[1]) < 1e-6;
      if (same) continue;
      const stmt = raw.prepare('UPDATE content SET lat = ?, lng = ? WHERE id = ?');
      stmt.bind([c[0], c[1], id]);
      stmt.step();
      stmt.free();
      fixed += 1;
    }
  }

  if (fixed > 0) console.log(`[db] 已按坐标表校准 ${fixed} 条内容的坐标`);
}

/**
 * 预置点评种子：comments 表为空时，把 review-seeds.js 中
 * 基于「综合公开点评要点整理」的评论按标题匹配写入。
 * 只在空表时执行，可反复重启，不会重复插入。
 */
function seedComments() {
  const { total } = prepare('SELECT COUNT(*) AS total FROM comments').get();
  if (total > 0) return 0;

  let seeds;
  try {
    seeds = require('./review-seeds');
  } catch (e) {
    return 0;
  }

  let inserted = 0;
  for (const [title, list] of Object.entries(seeds)) {
    if (!Array.isArray(list)) continue;
    for (const c of list) {
      const res = prepare(`
        INSERT INTO comments (content_id, nickname, avatar, rating, content, likes, source, created_at)
        SELECT id, ?, ?, ?, ?, ?, 'digest', datetime('now', ?)
        FROM content WHERE title = ?
      `).run(
        c.nickname, c.avatar || '🙂', c.rating || 5, c.content,
        c.likes || 0, `-${c.days || 1} day`, title
      );
      inserted += res.changes;
    }
  }
  if (inserted > 0) console.log(`[db] 已写入 ${inserted} 条预置点评（综合公开点评整理）`);
  return inserted;
}

/** 初始化：加载 sql.js，读取（或新建）数据库文件，确保表结构存在 */
const ready = (async () => {
  SQL = await initSqlJs();
  if (fs.existsSync(dbPath)) {
    raw = new SQL.Database(new Uint8Array(fs.readFileSync(dbPath)));
  } else {
    raw = new SQL.Database();
  }
  pragma('foreign_keys = ON');
  raw.exec(SCHEMA);
  migrateGeo();
  persist();
  seedComments();
  persist();
  console.log('[db] SQLite 已就绪（sql.js，纯 WASM，无需原生编译）');
})();

module.exports = { ready, prepare, exec, pragma };
