// ============================================================================
// ADRM 2.0 — SQLite Database (sql.js — Pure JS, No C++ Compilation)
// ============================================================================
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'adrm.db');
let db = null;

async function getDb() {
  if (db) return db;
  const SQL = await initSqlJs();

  // Load existing DB or create new
  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  // Create schema
  db.run(`
    CREATE TABLE IF NOT EXISTS banks (
      bank_key      TEXT PRIMARY KEY,
      name          TEXT NOT NULL,
      cbs_system    TEXT NOT NULL,
      protocol      TEXT NOT NULL,
      ifsc_prefix   TEXT NOT NULL,
      nodal_officer TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS disputes (
      id                    TEXT PRIMARY KEY,
      acknowledgement_no    TEXT NOT NULL UNIQUE,
      victim_name           TEXT NOT NULL,
      category              TEXT NOT NULL,
      category_label        TEXT NOT NULL,
      merchant_type         TEXT,
      city                  TEXT,
      state                 TEXT,

      bank_key              TEXT NOT NULL,
      ifsc_code             TEXT,
      account_no            TEXT,
      frozen_account        TEXT,

      total_frozen_amount         INTEGER NOT NULL,
      disputed_transaction_amount INTEGER NOT NULL,
      unfreeze_eligible           INTEGER NOT NULL DEFAULT 0,
      lien_hold_amount            INTEGER NOT NULL DEFAULT 0,

      disputed_txn_id       TEXT,
      upi_acquirer          TEXT,
      freeze_date           TEXT,
      dispute_date          TEXT,
      gstin                 TEXT,

      risk_score              REAL DEFAULT 0,
      authenticity_confidence REAL DEFAULT 0,
      xai_pass_rate           INTEGER DEFAULT 0,

      recommendation_action       TEXT,
      recommendation_lien_amount  INTEGER DEFAULT 0,
      recommendation_unfreeze     INTEGER DEFAULT 0,
      recommendation_rationale    TEXT,
      recommendation_bnss_section TEXT,
      recommendation_confidence   REAL DEFAULT 0,

      status                TEXT NOT NULL DEFAULT 'SUBMITTED',
      identity_verified     INTEGER DEFAULT 0,
      auth_method           TEXT,

      submitted_evidence    TEXT,
      forensics_result      TEXT,
      xai_checklist         TEXT,

      court_app_generated   INTEGER DEFAULT 0,
      magistrate_court      TEXT,
      investigating_officer TEXT,

      cbs_execution_status  TEXT DEFAULT 'PENDING',
      cbs_payload_sent      TEXT,
      cbs_response          TEXT,
      cbs_executed_at       TEXT,

      sla_deadline_hours          INTEGER DEFAULT 360,
      estimated_resolution_hours  INTEGER,

      created_at    TEXT DEFAULT (datetime('now')),
      updated_at    TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS audit_log (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      dispute_id  TEXT,
      action      TEXT NOT NULL,
      actor       TEXT NOT NULL,
      actor_role  TEXT NOT NULL,
      details     TEXT,
      ip_address  TEXT,
      hsm_token   TEXT,
      previous_hash TEXT DEFAULT '0000000000000000000000000000000000000000000000000000000000000000',
      entry_hash    TEXT,
      created_at  TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS watermarks (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      watermark_id    TEXT NOT NULL UNIQUE,
      dispute_id      TEXT,
      bank_key        TEXT,
      bank_name       TEXT,
      purpose         TEXT,
      citizen_name    TEXT,
      fingerprint     TEXT NOT NULL,
      manifest_hash   TEXT,
      svg_watermark   TEXT,
      issued_at       TEXT DEFAULT (datetime('now')),
      reuse_detected  INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS security_events (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type  TEXT NOT NULL,
      description TEXT NOT NULL,
      status      TEXT NOT NULL,
      created_at  TEXT DEFAULT (datetime('now'))
    );
  `);

  // ── Run migrations: safely add new columns if upgrading existing DB ──
  runMigrations(db);

  saveDb();
  return db;
}

/**
 * Safe schema migrations — ALTER TABLE ADD COLUMN is idempotent via try/catch.
 * SQLite does NOT support IF NOT EXISTS for columns, so we catch the error.
 */
function runMigrations(db) {
  const migrations = [
    // v2: Add hash-chain columns to audit_log
    "ALTER TABLE audit_log ADD COLUMN previous_hash TEXT DEFAULT '0000000000000000000000000000000000000000000000000000000000000000'",
    "ALTER TABLE audit_log ADD COLUMN entry_hash TEXT",
    // v2: Create watermarks table (IF NOT EXISTS is safe)
    `CREATE TABLE IF NOT EXISTS watermarks (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      watermark_id    TEXT NOT NULL UNIQUE,
      dispute_id      TEXT,
      bank_key        TEXT,
      bank_name       TEXT,
      purpose         TEXT,
      citizen_name    TEXT,
      fingerprint     TEXT NOT NULL,
      manifest_hash   TEXT,
      svg_watermark   TEXT,
      issued_at       TEXT DEFAULT (datetime('now')),
      reuse_detected  INTEGER DEFAULT 0
    )`,
  ];

  let applied = 0;
  for (const sql of migrations) {
    try {
      db.run(sql);
      applied++;
    } catch (e) {
      // Column already exists — safe to ignore
      if (!e.message.includes('duplicate column name') && !e.message.includes('already exists')) {
        console.warn('Migration warning:', e.message.substring(0, 80));
      }
    }
  }
  if (applied > 0) {
    console.log(`✓ DB migrations applied (${applied} statements).`);
  }
}


function saveDb() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  }
}

module.exports = { getDb, saveDb };
