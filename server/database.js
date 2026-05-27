const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

let sqlDb = null;
const dbPath = path.join(__dirname, 'travel_diary.db');

class PreparedStatement {
  constructor(sql) {
    this.sql = sql;
  }
  run(...params) {
    const stmt = sqlDb.prepare(this.sql);
    if (params.length) stmt.bind(params);
    stmt.step();
    stmt.free();
    const r = sqlDb.exec("SELECT last_insert_rowid() as id, changes() as c");
    db.save();
    return {
      lastInsertRowid: r.length > 0 ? r[0].values[0][0] : 0,
      changes: r.length > 0 ? r[0].values[0][1] : 0
    };
  }
  get(...params) {
    try {
      const stmt = sqlDb.prepare(this.sql);
      if (params.length) stmt.bind(params);
      let row;
      if (stmt.step()) row = stmt.getAsObject();
      stmt.free();
      return row;
    } catch(e) {
      console.error('DB get error:', e.message, this.sql);
      return undefined;
    }
  }
  all(...params) {
    try {
      const stmt = sqlDb.prepare(this.sql);
      if (params.length) stmt.bind(params);
      const rows = [];
      while (stmt.step()) rows.push(stmt.getAsObject());
      stmt.free();
      return rows;
    } catch(e) {
      console.error('DB all error:', e.message, this.sql);
      return [];
    }
  }
}

const db = {
  prepare(sql) { return new PreparedStatement(sql); },
  exec(sql) { sqlDb.run(sql); db.save(); },
  pragma() {},
  save() {
    if (sqlDb) {
      try {
        const data = sqlDb.export();
        fs.writeFileSync(dbPath, Buffer.from(data));
      } catch(e) {}
    }
  }
};

async function initDb() {
  const SQL = await initSqlJs();
  try {
    const buf = fs.readFileSync(dbPath);
    sqlDb = new SQL.Database(buf);
  } catch(e) {
    sqlDb = new SQL.Database();
  }

  sqlDb.run("PRAGMA foreign_keys = ON");

  const tables = `
    CREATE TABLE IF NOT EXISTS users (
      userId INTEGER PRIMARY KEY AUTOINCREMENT,
      openid TEXT UNIQUE NOT NULL,
      nickname TEXT DEFAULT '旅行者',
      avatar TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      createTime DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS diaries (
      diaryId INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      title TEXT NOT NULL,
      content TEXT DEFAULT '',
      location TEXT DEFAULT '',
      longitude REAL DEFAULT 0,
      latitude REAL DEFAULT 0,
      coverImage TEXT DEFAULT '',
      createTime DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS comments (
      commentId INTEGER PRIMARY KEY AUTOINCREMENT,
      diaryId INTEGER NOT NULL,
      userId INTEGER NOT NULL,
      content TEXT NOT NULL,
      createTime DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS likes (
      likeId INTEGER PRIMARY KEY AUTOINCREMENT,
      diaryId INTEGER NOT NULL,
      userId INTEGER NOT NULL,
      createTime DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(diaryId, userId)
    );
    CREATE TABLE IF NOT EXISTS media (
      mediaId INTEGER PRIMARY KEY AUTOINCREMENT,
      diaryId INTEGER NOT NULL,
      fileUrl TEXT NOT NULL,
      fileType TEXT DEFAULT 'image',
      createTime DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS travel_plans (
      planId INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      title TEXT NOT NULL,
      startTime TEXT,
      endTime TEXT,
      description TEXT DEFAULT '',
      coverImage TEXT DEFAULT '',
      createTime DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS spots (
      spotId INTEGER PRIMARY KEY AUTOINCREMENT,
      planId INTEGER NOT NULL,
      spotName TEXT NOT NULL,
      address TEXT DEFAULT '',
      longitude REAL DEFAULT 0,
      latitude REAL DEFAULT 0,
      visitTime TEXT,
      coverImage TEXT DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS recommendations (
      recId INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      address TEXT DEFAULT '',
      longitude REAL DEFAULT 0,
      latitude REAL DEFAULT 0,
      coverImage TEXT DEFAULT '',
      rating REAL DEFAULT 4.5,
      category TEXT DEFAULT ''
    );
  `;
  tables.split(';').filter(s => s.trim()).forEach(s => {
    try { sqlDb.run(s.trim() + ';'); } catch(e) {}
  });

  db.save();
  return db;
}

db.init = initDb;
module.exports = db;
