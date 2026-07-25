// ============================================================================
// ADRM 2.0 — Immutable Hash-Chained Audit Log
// Each entry hashes its own content + previous entry's hash.
// Tamper-evident: any modification breaks the chain.
// ============================================================================
const crypto = require('crypto');

/**
 * Compute SHA-256 hash of an audit entry's content.
 * Deterministic: same input always gives same hash.
 */
function computeEntryHash(entry, previousHash) {
  const canonical = JSON.stringify({
    dispute_id: entry.dispute_id || null,
    action: entry.action,
    actor: entry.actor,
    actor_role: entry.actor_role,
    details: entry.details || null,
    created_at: entry.created_at,
    previous_hash: previousHash,
  });
  return crypto.createHash('sha256').update(canonical, 'utf8').digest('hex');
}

/**
 * Write a new immutable audit log entry.
 * Links to the previous entry via hash chain.
 */
function writeAuditEntry(db, { disputeId, action, actor, actorRole, details, ipAddress }) {
  // Get the last entry's hash to chain from
  const lastEntryResult = db.exec('SELECT entry_hash FROM audit_log ORDER BY id DESC LIMIT 1');
  const previousHash = lastEntryResult.length > 0 && lastEntryResult[0].values.length > 0
    ? lastEntryResult[0].values[0][0]
    : '0000000000000000000000000000000000000000000000000000000000000000'; // Genesis hash

  const createdAt = new Date().toISOString();
  const entryData = {
    dispute_id: disputeId || null,
    action,
    actor,
    actor_role: actorRole,
    details: details || null,
    created_at: createdAt,
    previous_hash: previousHash,
  };

  const entryHash = computeEntryHash(entryData, previousHash);
  const hsmToken = crypto.randomBytes(8).toString('hex'); // Simulated HSM signing token

  db.run(
    `INSERT INTO audit_log 
     (dispute_id, action, actor, actor_role, details, ip_address, hsm_token, previous_hash, entry_hash, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      disputeId || null, action, actor, actorRole,
      details || null, ipAddress || '127.0.0.1',
      hsmToken, previousHash, entryHash, createdAt
    ]
  );

  return { entryHash, previousHash, createdAt };
}

/**
 * Verify the integrity of the audit chain.
 * The chain is GLOBAL (each entry links to the global previous entry).
 * If disputeId is given, returns only that dispute's entries in the report,
 * but validates the entire global chain for integrity.
 */
function verifyAuditChain(db, disputeId) {
  // Always fetch ALL entries to verify the global chain
  const allResult = db.exec('SELECT * FROM audit_log ORDER BY id ASC');
  if (!allResult.length || !allResult[0].values.length) {
    return { valid: true, totalEntries: 0, message: 'No entries to verify', chainReport: [] };
  }

  const cols = allResult[0].columns;
  const allRows = allResult[0].values.map(row => {
    const obj = {};
    cols.forEach((c, i) => { obj[c] = row[i]; });
    return obj;
  });

  // Verify the global chain
  let brokenAt = null;
  let lastValidHash = '0000000000000000000000000000000000000000000000000000000000000000';
  const globalValidity = {};

  for (const row of allRows) {
    // Legacy entries — treat as valid anchors, use their stored previous_hash as next anchor
    if (!row.entry_hash) {
      globalValidity[row.id] = { valid: true, legacy: true };
      // Don't update lastValidHash — legacy entries had no hash
      continue;
    }

    const recomputed = computeEntryHash({
      dispute_id: row.dispute_id, action: row.action, actor: row.actor,
      actor_role: row.actor_role, details: row.details, created_at: row.created_at,
    }, lastValidHash);

    const hashMatches = recomputed === row.entry_hash;
    const chainLinked = row.previous_hash === lastValidHash;
    const entryValid = hashMatches && chainLinked;

    globalValidity[row.id] = { valid: entryValid, hashMatches, chainLinked };

    if (entryValid) {
      lastValidHash = row.entry_hash;
    } else if (!brokenAt) {
      brokenAt = { id: row.id, action: row.action };
    }
  }

  // Build report — filtered to dispute if specified, but global validity applied
  const reportRows = disputeId
    ? allRows.filter(r => r.dispute_id === disputeId)
    : allRows;

  const chainReport = reportRows.map((row, i) => {
    const v = globalValidity[row.id] || {};
    return {
      index: i + 1, id: row.id,
      action: row.action, actor: row.actor,
      entryHash: row.entry_hash ? row.entry_hash.substring(0, 16) + '...' : 'LEGACY',
      previousHash: row.previous_hash ? row.previous_hash.substring(0, 16) + '...' : 'GENESIS',
      hashMatches: v.legacy ? true : (v.hashMatches || false),
      chainLinked: v.legacy ? true : (v.chainLinked || false),
      valid: v.valid || false,
      legacy: v.legacy || false,
      hsmToken: row.hsm_token,
      createdAt: row.created_at,
    };
  });

  const disputeBroken = chainReport.find(e => !e.valid && !e.legacy);

  return {
    valid: !brokenAt,
    globalChainValid: !brokenAt,
    totalEntries: reportRows.length,
    totalGlobalEntries: allRows.length,
    brokenAt: disputeBroken ? { index: disputeBroken.index, id: disputeBroken.id, action: disputeBroken.action } : null,
    message: brokenAt
      ? `Global chain BROKEN at entry id=${brokenAt.id} (${brokenAt.action}). Tampering detected.`
      : `All ${allRows.length} global entries verified. Chain intact.${disputeId ? ` Showing ${reportRows.length} entries for dispute ${disputeId}.` : ''}`,
    chainReport,
  };
}


/**
 * Get full audit trail formatted for display
 */
function getAuditTrail(db, disputeId) {
  const result = db.exec(`SELECT * FROM audit_log WHERE dispute_id = '${disputeId}' ORDER BY id DESC`);
  if (!result.length) return [];
  const cols = result[0].columns;
  return result[0].values.map(row => {
    const obj = {};
    cols.forEach((c, i) => { obj[c] = row[i]; });
    return obj;
  });
}

module.exports = { writeAuditEntry, verifyAuditChain, getAuditTrail, computeEntryHash };
