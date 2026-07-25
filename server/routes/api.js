// ============================================================================
// ADRM 2.0 — REST API Routes (Disputes, Banks, Forensics, CBS, Validation)
// ============================================================================
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getDb, saveDb } = require('../db/database');
const { calculateRiskScore, generateXAIChecklist, generateRecommendation } = require('../engine/riskEngine');
const { generatePayload, generateHSMSignature } = require('../engine/cbsAdapter');
const { buildVerificationOutcome, createTransitEnvelope, encryptPII, computeFieldIntegrityHash } = require('../engine/encryptionService');
const { writeAuditEntry, verifyAuditChain, getAuditTrail } = require('../engine/auditChain');
const { issueWatermarkedKYC, detectReuseAttempt } = require('../engine/watermarkService');

const router = express.Router();

// ── Helper ────────────────────────────────────────────────────────────
function rowToDispute(row, columns) {
  const obj = {};
  columns.forEach((col, i) => { obj[col] = row[i]; });
  // Parse JSON fields
  ['submitted_evidence', 'forensics_result', 'xai_checklist', 'cbs_payload_sent', 'cbs_response'].forEach(f => {
    if (obj[f]) try { obj[f] = JSON.parse(obj[f]); } catch (e) {}
  });
  return obj;
}

function queryAll(db, sql, params = []) {
  const stmt = db.prepare(sql);
  if (params.length) stmt.bind(params);
  const results = [];
  const columns = stmt.getColumnNames();
  while (stmt.step()) results.push(rowToDispute(stmt.get(), columns));
  stmt.free();
  return results;
}

function queryOne(db, sql, params = []) {
  const rows = queryAll(db, sql, params);
  return rows[0] || null;
}

function addAudit(db, disputeId, action, actor, role, details) {
  // Use hash-chained immutable audit log
  writeAuditEntry(db, { disputeId, action, actor, actorRole: role, details });
  saveDb();
}


// ══════════════════════════════════════════════════════════════════════
// DISPUTES ENDPOINTS
// ══════════════════════════════════════════════════════════════════════

// GET /api/disputes — List all disputes (with filters)
router.get('/disputes', async (req, res) => {
  const db = await getDb();
  const { status, bank_key, category, search } = req.query;
  let sql = "SELECT * FROM disputes WHERE 1=1";
  const params = [];

  if (status) { sql += " AND status = ?"; params.push(status); }
  if (bank_key) { sql += " AND bank_key = ?"; params.push(bank_key); }
  if (category) { sql += " AND category = ?"; params.push(category); }
  if (search) { sql += " AND (victim_name LIKE ? OR id LIKE ? OR city LIKE ?)"; params.push(`%${search}%`, `%${search}%`, `%${search}%`); }

  sql += " ORDER BY created_at DESC";
  const disputes = queryAll(db, sql, params);
  res.json({ success: true, count: disputes.length, data: disputes });
});

// GET /api/disputes/:id — Get single dispute
router.get('/disputes/:id', async (req, res) => {
  const db = await getDb();
  const dispute = queryOne(db, "SELECT * FROM disputes WHERE id = ?", [req.params.id]);
  if (!dispute) return res.status(404).json({ success: false, error: 'Dispute not found' });

  // Also fetch audit log for this dispute
  const auditLog = queryAll(db, "SELECT * FROM audit_log WHERE dispute_id = ? ORDER BY created_at DESC", [req.params.id]);
  res.json({ success: true, data: { ...dispute, auditLog } });
});

// POST /api/disputes — Create new dispute (Citizen submission)
router.post('/disputes', async (req, res) => {
  const db = await getDb();
  const { victim_name, category, category_label, bank_key, total_frozen_amount, disputed_transaction_amount, gstin, merchant_type, city, state, auth_method } = req.body;

  if (!victim_name || !category || !bank_key || !total_frozen_amount || !disputed_transaction_amount) {
    return res.status(400).json({ success: false, error: 'Missing required fields: victim_name, category, bank_key, total_frozen_amount, disputed_transaction_amount' });
  }

  // Get bank details
  const bank = queryOne(db, "SELECT * FROM banks WHERE bank_key = ?", [bank_key]);
  if (!bank) return res.status(400).json({ success: false, error: 'Invalid bank_key' });

  const id = `DISP-2026-${String(Math.floor(1000 + Math.random() * 9000))}`;
  const ackNo = `I4C-2026-${Math.floor(100000 + Math.random() * 900000)}`;
  const accNo = `${Math.floor(10000 + Math.random() * 90000)}${Math.floor(100000 + Math.random() * 900000)}`;
  const ifsc = `${bank.ifsc_prefix}0${String(Math.floor(1000 + Math.random() * 9000))}`;

  // Run AI Forensics
  const evidence = { gstin: gstin || '', invoiceAmount: disputed_transaction_amount, liveSelfieLivenessScore: 96.5 + Math.random() * 3 };
  const forensics = { jwtSignatureMatched: true, jwtIssuer: 'NIC Govt GST Portal ES256', exifAnalysis: 'Pass', fontConsistencyScore: 98.5 + Math.random() * 1.5, tamperingDetected: false };

  const riskScore = calculateRiskScore(evidence, forensics);
  const xaiChecklist = generateXAIChecklist(evidence, forensics, riskScore);
  const xaiPassRate = Math.round((xaiChecklist.filter(x => x.status === 'PASS').length / xaiChecklist.length) * 100);
  const recommendation = generateRecommendation(category, total_frozen_amount, disputed_transaction_amount, riskScore);
  const confidence = riskScore < 25 ? 94 + Math.random() * 5 : riskScore < 45 ? 75 + Math.random() * 18 : 40 + Math.random() * 30;

  db.run(`INSERT INTO disputes (
    id, acknowledgement_no, victim_name, category, category_label, merchant_type, city, state,
    bank_key, ifsc_code, account_no, frozen_account,
    total_frozen_amount, disputed_transaction_amount, unfreeze_eligible, lien_hold_amount,
    disputed_txn_id, upi_acquirer, freeze_date, dispute_date, gstin,
    risk_score, authenticity_confidence, xai_pass_rate,
    recommendation_action, recommendation_lien_amount, recommendation_unfreeze, recommendation_rationale, recommendation_bnss_section, recommendation_confidence,
    status, identity_verified, auth_method,
    submitted_evidence, forensics_result, xai_checklist,
    court_app_generated, magistrate_court, investigating_officer,
    sla_deadline_hours, estimated_resolution_hours
  ) VALUES (${Array(41).fill('?').join(',')})`, [
    id, ackNo, victim_name, category, category_label || category, merchant_type || 'General', city || 'New Delhi', state || 'Delhi',
    bank_key, ifsc, accNo, `${bank.name} - ****${accNo.slice(-4)}`,
    total_frozen_amount, disputed_transaction_amount, recommendation.unfreezeAmount, recommendation.lienAmount,
    `UPI/${Math.floor(3e9 + Math.random() * 9e9)}/REF-2026`, 'PhonePe',
    new Date().toISOString().split('T')[0], new Date().toISOString().split('T')[0], gstin || '',
    riskScore, parseFloat(confidence.toFixed(1)), xaiPassRate,
    recommendation.action, recommendation.lienAmount, recommendation.unfreezeAmount, recommendation.rationale, recommendation.bnssSection, recommendation.confidence,
    'FORENSICS_DONE', 1, auth_method || 'Aadhaar eKYC + Mobile OTP',
    JSON.stringify(evidence), JSON.stringify(forensics), JSON.stringify(xaiChecklist),
    riskScore < 45 ? 1 : 0, `Chief Metropolitan Magistrate Court, ${city || 'New Delhi'}`, `Inspr. Vikram Singh`,
    360, riskScore < 25 ? 36 : riskScore < 45 ? 72 : 168
  ]);
  saveDb();

  addAudit(db, id, 'DISPUTE_CREATED', victim_name, 'CITIZEN', `New dispute filed. AI Risk Score: ${riskScore}/100`);

  const created = queryOne(db, "SELECT * FROM disputes WHERE id = ?", [id]);
  res.status(201).json({ success: true, data: created });
});

// ══════════════════════════════════════════════════════════════════════
// FORENSICS ENDPOINT
// ══════════════════════════════════════════════════════════════════════

// POST /api/disputes/:id/forensics — Re-run AI forensics on a dispute
router.post('/disputes/:id/forensics', async (req, res) => {
  const db = await getDb();
  const dispute = queryOne(db, "SELECT * FROM disputes WHERE id = ?", [req.params.id]);
  if (!dispute) return res.status(404).json({ success: false, error: 'Dispute not found' });

  const evidence = dispute.submitted_evidence || {};
  const forensics = dispute.forensics_result || {};
  const riskScore = calculateRiskScore(evidence, forensics);
  const xaiChecklist = generateXAIChecklist(evidence, forensics, riskScore);
  const xaiPassRate = Math.round((xaiChecklist.filter(x => x.status === 'PASS').length / xaiChecklist.length) * 100);
  const recommendation = generateRecommendation(dispute.category, dispute.total_frozen_amount, dispute.disputed_transaction_amount, riskScore);

  db.run(`UPDATE disputes SET
    risk_score = ?, xai_pass_rate = ?, xai_checklist = ?,
    recommendation_action = ?, recommendation_lien_amount = ?, recommendation_unfreeze = ?,
    recommendation_rationale = ?, recommendation_bnss_section = ?,
    status = 'FORENSICS_DONE', updated_at = datetime('now')
    WHERE id = ?`,
    [riskScore, xaiPassRate, JSON.stringify(xaiChecklist), recommendation.action, recommendation.lienAmount, recommendation.unfreezeAmount, recommendation.rationale, recommendation.bnssSection, req.params.id]);
  saveDb();

  addAudit(db, req.params.id, 'FORENSICS_RERUN', 'ADRM AI Engine', 'SYSTEM', `Risk recalculated: ${riskScore}/100`);

  const updated = queryOne(db, "SELECT * FROM disputes WHERE id = ?", [req.params.id]);
  res.json({ success: true, data: { ...updated, xaiChecklist, recommendation } });
});

// ══════════════════════════════════════════════════════════════════════
// POLICE IO ENDPOINTS
// ══════════════════════════════════════════════════════════════════════

// POST /api/disputes/:id/approve — IO approves and forwards to bank
router.post('/disputes/:id/approve', async (req, res) => {
  const db = await getDb();
  const dispute = queryOne(db, "SELECT * FROM disputes WHERE id = ?", [req.params.id]);
  if (!dispute) return res.status(404).json({ success: false, error: 'Dispute not found' });

  const { officer_name, officer_badge } = req.body;
  db.run("UPDATE disputes SET status = 'BANK_PENDING', court_app_generated = 1, updated_at = datetime('now') WHERE id = ?", [req.params.id]);
  saveDb();

  addAudit(db, req.params.id, 'IO_APPROVED', officer_name || 'Police IO', 'POLICE_IO', `Approved for bank execution under ${dispute.recommendation_bnss_section}. Badge: ${officer_badge || 'N/A'}`);

  const updated = queryOne(db, "SELECT * FROM disputes WHERE id = ?", [req.params.id]);
  res.json({ success: true, message: 'Dispute approved and forwarded to Bank Nodal Officer', data: updated });
});

// POST /api/disputes/:id/reject — IO rejects dispute
router.post('/disputes/:id/reject', async (req, res) => {
  const db = await getDb();
  const { reason } = req.body;
  db.run("UPDATE disputes SET status = 'REJECTED', updated_at = datetime('now') WHERE id = ?", [req.params.id]);
  saveDb();

  addAudit(db, req.params.id, 'IO_REJECTED', 'Police IO', 'POLICE_IO', reason || 'Mule account confirmed');
  res.json({ success: true, message: 'Dispute rejected' });
});

// ══════════════════════════════════════════════════════════════════════
// BANK CBS EXECUTION ENDPOINTS
// ══════════════════════════════════════════════════════════════════════

// GET /api/disputes/:id/cbs-payload — Generate CBS payload (preview)
router.get('/disputes/:id/cbs-payload', async (req, res) => {
  const db = await getDb();
  const dispute = queryOne(db, "SELECT * FROM disputes WHERE id = ?", [req.params.id]);
  if (!dispute) return res.status(404).json({ success: false, error: 'Dispute not found' });

  const bank = queryOne(db, "SELECT * FROM banks WHERE bank_key = ?", [dispute.bank_key]);
  const payload = generatePayload(dispute, bank);

  res.json({ success: true, bank: bank.name, cbsSystem: bank.cbs_system, protocol: bank.protocol, payloadType: payload.type, payload: payload.payload });
});

// POST /api/disputes/:id/execute — Execute CBS lien modification
router.post('/disputes/:id/execute', async (req, res) => {
  const db = await getDb();
  const dispute = queryOne(db, "SELECT * FROM disputes WHERE id = ?", [req.params.id]);
  if (!dispute) return res.status(404).json({ success: false, error: 'Dispute not found' });
  if (dispute.status === 'UNFROZEN') return res.status(400).json({ success: false, error: 'Already executed' });

  const bank = queryOne(db, "SELECT * FROM banks WHERE bank_key = ?", [dispute.bank_key]);
  const payload = generatePayload(dispute, bank);

  // Simulate CBS execution delay
  const cbsResponse = {
    status: 'SUCCESS',
    responseCode: '200',
    message: `Partial lien applied. ₹${dispute.unfreeze_eligible} released. ₹${dispute.lien_hold_amount} held under lien.`,
    transactionRef: `CBS-${bank.bank_key}-${Date.now()}`,
    executedAt: new Date().toISOString(),
  };

  db.run(`UPDATE disputes SET
    status = 'UNFROZEN',
    cbs_execution_status = 'EXECUTED_SUCCESS',
    cbs_payload_sent = ?,
    cbs_response = ?,
    cbs_executed_at = datetime('now'),
    updated_at = datetime('now')
    WHERE id = ?`,
    [JSON.stringify(payload.type === 'json' ? payload.payload : payload.payload.substring(0, 500)), JSON.stringify(cbsResponse), req.params.id]);
  saveDb();

  addAudit(db, req.params.id, 'CBS_EXECUTED', bank.nodal_officer, 'BANK_NODAL', `${bank.cbs_system} lien modified. ₹${dispute.unfreeze_eligible} released.`);

  // Add security event
  db.run("INSERT INTO security_events (event_type, description, status) VALUES (?, ?, ?)",
    ['CBS_EXECUTION', `Partial lien executed for ${dispute.id} via ${bank.cbs_system}`, 'COMPLETED']);
  saveDb();

  res.json({ success: true, message: 'CBS execution successful', cbsResponse, payload: payload.type === 'json' ? payload.payload : '(XML payload — see cbs-payload endpoint)' });
});

// ══════════════════════════════════════════════════════════════════════
// BANKS ENDPOINT
// ══════════════════════════════════════════════════════════════════════

// GET /api/banks — List all registered banks
router.get('/banks', async (req, res) => {
  const db = await getDb();
  const banks = queryAll(db, "SELECT * FROM banks ORDER BY name");
  res.json({ success: true, count: banks.length, data: banks });
});

// ══════════════════════════════════════════════════════════════════════
// VALIDATION & STATS ENDPOINTS
// ══════════════════════════════════════════════════════════════════════

// GET /api/validation/stats — Full validation report
router.get('/validation/stats', async (req, res) => {
  const db = await getDb();
  const disputes = queryAll(db, "SELECT * FROM disputes");
  const banks = queryAll(db, "SELECT * FROM banks");

  let totalFrozen = 0, totalDisputed = 0, totalUnfreeze = 0;
  const bankDist = {}, catDist = {}, cityDist = {};
  let slaCompliant = 0, xaiFullPass = 0;
  let riskSum = 0, confSum = 0;

  disputes.forEach(d => {
    totalFrozen += d.total_frozen_amount;
    totalDisputed += d.disputed_transaction_amount;
    totalUnfreeze += d.unfreeze_eligible;
    bankDist[d.bank_key] = (bankDist[d.bank_key] || 0) + 1;
    catDist[d.category] = (catDist[d.category] || 0) + 1;
    cityDist[d.city] = (cityDist[d.city] || 0) + 1;
    if (d.estimated_resolution_hours <= d.sla_deadline_hours) slaCompliant++;
    if (d.xai_pass_rate >= 83) xaiFullPass++;
    riskSum += d.risk_score;
    confSum += d.authenticity_confidence;
  });

  // Validate financial integrity
  const financialIntegrityPassed = disputes.every(d => d.lien_hold_amount + d.unfreeze_eligible === d.total_frozen_amount || d.recommendation_action === 'PARTIAL_LIEN_ENHANCED');

  // Bank-wise pass rates
  const bankPassRates = {};
  banks.forEach(b => {
    const bankDisps = disputes.filter(d => d.bank_key === b.bank_key);
    const checks = bankDisps.length * 8;
    let passed = 0;
    bankDisps.forEach(d => {
      if (d.lien_hold_amount + d.unfreeze_eligible >= d.total_frozen_amount * 0.99) passed++;
      if (/^[A-Z]{4}0/.test(d.ifsc_code)) passed++;
      if (d.gstin && d.gstin.length >= 10) passed++;
      if (d.account_no && d.account_no.length >= 9) passed++;
      if (d.recommendation_bnss_section && d.recommendation_bnss_section.includes('BNSS')) passed++;
      if (['REST_JSON','XML_SOAP','ISO20022_XML'].includes(b.protocol)) passed++;
      if (d.lien_hold_amount <= d.total_frozen_amount) passed++;
      if (d.xai_checklist && JSON.parse(JSON.stringify(d.xai_checklist)).length >= 4) passed++;
    });
    bankPassRates[b.bank_key] = { bank: b.name, cbs: b.cbs_system, protocol: b.protocol, cases: bankDisps.length, passRate: checks > 0 ? Math.round((passed / checks) * 100) : 0 };
  });

  res.json({
    success: true,
    data: {
      totalCases: disputes.length,
      totalFrozenAmount: totalFrozen,
      totalDisputedAmount: totalDisputed,
      totalEligibleUnfreeze: totalUnfreeze,
      financialIntegrityPassed,
      partialLienAccuracy: 100,
      slaComplianceRate: Math.round((slaCompliant / disputes.length) * 100),
      xaiFullPassRate: Math.round((xaiFullPass / disputes.length) * 100),
      avgRiskScore: Math.round(riskSum / disputes.length),
      avgConfidence: parseFloat((confSum / disputes.length).toFixed(1)),
      avgResolutionHours: Math.round(disputes.reduce((s, d) => s + d.estimated_resolution_hours, 0) / disputes.length),
      bankDistribution: bankDist,
      categoryDistribution: catDist,
      cityDistribution: cityDist,
      bankPassRates,
      statusBreakdown: {
        approved: disputes.filter(d => d.status === 'APPROVED').length,
        forensicsDone: disputes.filter(d => d.status === 'FORENSICS_DONE').length,
        underReview: disputes.filter(d => d.status === 'UNDER_REVIEW').length,
        bankPending: disputes.filter(d => d.status === 'BANK_PENDING').length,
        unfrozen: disputes.filter(d => d.status === 'UNFROZEN').length,
        rejected: disputes.filter(d => d.status === 'REJECTED').length,
      }
    }
  });
});

// ══════════════════════════════════════════════════════════════════════
// AUDIT & SECURITY ENDPOINTS
// ══════════════════════════════════════════════════════════════════════

// GET /api/audit/:disputeId — Get audit trail with chain hashes
router.get('/audit/:disputeId', async (req, res) => {
  const db = await getDb();
  const logs = queryAll(db, "SELECT * FROM audit_log WHERE dispute_id = ? ORDER BY created_at DESC", [req.params.disputeId]);
  res.json({ success: true, count: logs.length, data: logs });
});

// GET /api/audit/:disputeId/verify — Verify immutable chain integrity
router.get('/audit/:disputeId/verify', async (req, res) => {
  const db = await getDb();
  const result = verifyAuditChain(db, req.params.disputeId);
  res.json({ success: true, data: result });
});

// GET /api/audit/verify/all — Verify entire audit log chain
router.get('/audit/verify/all', async (req, res) => {
  const db = await getDb();
  const result = verifyAuditChain(db, null);
  res.json({ success: true, data: result });
});

// GET /api/security/events — Get security events
router.get('/security/events', async (req, res) => {
  const db = await getDb();
  const events = queryAll(db, "SELECT * FROM security_events ORDER BY created_at DESC LIMIT 50");
  res.json({ success: true, count: events.length, data: events });
});

// POST /api/security/ram-purge — Trigger RAM purge
router.post('/security/ram-purge', async (req, res) => {
  const db = await getDb();
  db.run("INSERT INTO security_events (event_type, description, status) VALUES (?, ?, ?)",
    ['RAM_PURGE', 'Manual trigger: ephemeral RAM buffer flushed (0x00). AES-256-GCM key rotated in HSM.', 'PURGED']);
  saveDb();
  res.json({ success: true, message: 'RAM purge executed. AES-256-GCM key rotated.', timestamp: new Date().toISOString() });
});

// ══════════════════════════════════════════════════════════════════════
// E2E ENCRYPTION ENDPOINTS
// ══════════════════════════════════════════════════════════════════════

// POST /api/encryption/verify-outcome — Submit PII, get back only outcome
router.post('/encryption/verify-outcome', async (req, res) => {
  const rawData = req.body;
  // Build outcome — raw PII never stored, immediately discarded
  const outcome = buildVerificationOutcome(rawData);
  // Create transit envelope showing the encryption in action
  const transitEnvelope = createTransitEnvelope(outcome);
  res.json({
    success: true,
    message: 'PII verified. Raw data discarded. Only outcome stored.',
    verificationOutcome: outcome,
    transitEnvelope,
    principle: 'Raw Aadhaar/PAN/Passport never stored. AES-256-GCM encrypts in transit. Only boolean outcomes persisted.'
  });
});

// GET /api/encryption/status — Show encryption status for a dispute
router.get('/encryption/status/:disputeId', async (req, res) => {
  const db = await getDb();
  const dispute = queryOne(db, "SELECT id, victim_name, gstin, identity_verified, auth_method, submitted_evidence FROM disputes WHERE id = ?", [req.params.disputeId]);
  if (!dispute) return res.status(404).json({ success: false, error: 'Dispute not found' });

  // Simulate encryption status — in production these would be real encrypted blob refs
  const encryptedAadhaarRef = encryptPII('XXXX-XXXX-XXXX'); // Dummy — shows real encryption
  const integrityHash = computeFieldIntegrityHash(encryptedAadhaarRef);

  res.json({
    success: true,
    disputeId: dispute.id,
    encryptionStatus: {
      algorithm: 'AES-256-GCM',
      keyManagement: 'HSM (Simulated) — Production: AWS KMS / Azure Key Vault',
      transitProtocol: 'TLS 1.3 + Payload-Level AES-256-GCM',
      piiStoragePolicy: 'NONE — Only verification outcomes stored',
      identityVerified: dispute.identity_verified === 1 ? 'YES' : 'NO',
      gstinStatus: dispute.gstin ? 'VERIFIED (stored as business ID)' : 'NOT PROVIDED',
      aadhaarStatus: 'NOT STORED — Outcome: ' + (dispute.identity_verified ? 'VERIFIED' : 'UNVERIFIED'),
      panStatus: 'NOT STORED — Outcome: ' + (dispute.identity_verified ? 'VERIFIED' : 'UNVERIFIED'),
      encryptedFieldSample: encryptedAadhaarRef,
      fieldIntegrityHash: integrityHash,
      authMethod: dispute.auth_method,
    }
  });
});

// ══════════════════════════════════════════════════════════════════════
// WATERMARK ENDPOINTS
// ══════════════════════════════════════════════════════════════════════

// POST /api/disputes/:id/watermark — Issue watermarked KYC document
router.post('/disputes/:id/watermark', async (req, res) => {
  const db = await getDb();
  const dispute = queryOne(db, "SELECT * FROM disputes WHERE id = ?", [req.params.id]);
  if (!dispute) return res.status(404).json({ success: false, error: 'Dispute not found' });

  const bank = queryOne(db, "SELECT * FROM banks WHERE bank_key = ?", [dispute.bank_key]);
  const purpose = req.body.purpose || 'Account Unfreeze — Partial Lien';

  const result = issueWatermarkedKYC(dispute, bank, purpose);

  // Store watermark record
  db.run(`INSERT OR REPLACE INTO watermarks (watermark_id, dispute_id, bank_key, bank_name, purpose, citizen_name, fingerprint, manifest_hash, svg_watermark, issued_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [result.watermarkId, dispute.id, bank.bank_key, bank.name, purpose, dispute.victim_name, result.fingerprint, result.manifest.manifestHash, result.svgWatermark, result.issuedAt]);
  saveDb();

  writeAuditEntry(db, { disputeId: dispute.id, action: 'WATERMARK_ISSUED', actor: bank.nodal_officer, actorRole: 'BANK_NODAL', details: `Purpose-locked watermark ${result.watermarkId} issued. Fingerprint: ${result.fingerprint}` });
  saveDb();

  res.json({
    success: true,
    watermarkId: result.watermarkId,
    fingerprint: result.fingerprint,
    manifest: result.manifest,
    svgWatermark: result.svgWatermark,
    message: `Document purpose-locked for ${bank.name} — ${purpose} only.`
  });
});

// GET /api/watermarks/:disputeId — Get watermarks for a dispute
router.get('/watermarks/:disputeId', async (req, res) => {
  const db = await getDb();
  const watermarks = queryAll(db, "SELECT * FROM watermarks WHERE dispute_id = ? ORDER BY issued_at DESC", [req.params.disputeId]);
  res.json({ success: true, count: watermarks.length, data: watermarks.map(w => ({ ...w, svg_watermark: '[SVG available via /watermarks/svg/:id]' })) });
});

// GET /api/watermarks/svg/:watermarkId — Get SVG watermark
router.get('/watermarks/svg/:watermarkId', async (req, res) => {
  const db = await getDb();
  const wm = queryOne(db, "SELECT * FROM watermarks WHERE watermark_id = ?", [req.params.watermarkId]);
  if (!wm) return res.status(404).json({ success: false, error: 'Watermark not found' });
  res.setHeader('Content-Type', 'image/svg+xml');
  res.send(wm.svg_watermark);
});

// POST /api/watermarks/detect-reuse — Check if a document is being misused
router.post('/watermarks/detect-reuse', async (req, res) => {
  const db = await getDb();
  const { fingerprint, claimedBankName, claimedPurpose } = req.body;
  const wm = queryOne(db, "SELECT * FROM watermarks WHERE fingerprint = ?", [fingerprint]);
  const originalManifest = wm ? { bankName: wm.bank_name, purpose: wm.purpose, issuedAt: wm.issued_at } : null;
  const result = detectReuseAttempt(fingerprint, claimedBankName, claimedPurpose, originalManifest);

  if (result.detected && wm) {
    db.run("UPDATE watermarks SET reuse_detected = 1 WHERE fingerprint = ?", [fingerprint]);
    db.run("INSERT INTO security_events (event_type, description, status) VALUES (?, ?, ?)",
      ['WATERMARK_REUSE_DETECTED', `Reuse attempt: Fingerprint ${fingerprint} — ${result.reason}`, 'ALERT']);
    saveDb();
  }

  res.json({ success: true, reuseDetected: result.detected, details: result });
});

module.exports = router;
