// ============================================================================
// ADRM 2.0 — Dynamic Watermarked KYC Document Service (Server-Side SVG)
// Purpose-locks documents with bank, date, reference, and intended use.
// ============================================================================
const crypto = require('crypto');

/**
 * Generate a unique watermark fingerprint for a KYC document.
 * This fingerprint is baked into the document at issue time.
 */
function generateWatermarkFingerprint(params) {
  const { disputeId, bankName, purpose, citizenName, issuedAt } = params;
  const raw = `${disputeId}|${bankName}|${purpose}|${citizenName}|${issuedAt}`;
  return crypto.createHash('sha256').update(raw).digest('hex').substring(0, 16).toUpperCase();
}

/**
 * Generate SVG watermark overlay — embedded directly into document as layer.
 * This SVG is composited onto the document image server-side.
 */
function generateWatermarkSVG(params) {
  const {
    disputeId,
    bankName,
    purpose,
    citizenName,
    issuedAt,
    validFor,
    fingerprint,
  } = params;

  const date = new Date(issuedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const diagonalText = `ONLY FOR ${bankName.toUpperCase()} — ${purpose.toUpperCase()} • REF:${fingerprint} • ${date}`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
  <defs>
    <!-- Diagonal repeating watermark pattern -->
    <pattern id="wm-pattern" x="0" y="0" width="400" height="200" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
      <text x="0" y="80" 
            font-family="Arial, sans-serif" 
            font-size="11" 
            font-weight="bold"
            fill="rgba(193,154,107,0.18)" 
            letter-spacing="1">
        ${diagonalText}
      </text>
      <text x="0" y="120" 
            font-family="Arial, sans-serif" 
            font-size="9"
            fill="rgba(193,154,107,0.12)" 
            letter-spacing="0.5">
        ADRM 2.0 | UNAUTHORIZED USE PROHIBITED | ${fingerprint}
      </text>
    </pattern>
    <!-- QR-like fingerprint block -->
    <filter id="blur-soft">
      <feGaussianBlur stdDeviation="0.3"/>
    </filter>
  </defs>

  <!-- Full-document watermark layer -->
  <rect width="800" height="600" fill="url(#wm-pattern)"/>
  
  <!-- Bottom identity strip -->
  <rect x="0" y="555" width="800" height="45" fill="rgba(193,154,107,0.92)"/>
  <text x="12" y="572" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="white">
    ADRM 2.0 VERIFIED KYC DOCUMENT
  </text>
  <text x="12" y="585" font-family="Arial, sans-serif" font-size="8" fill="rgba(255,255,255,0.88)">
    PURPOSE: ${purpose} | BANK: ${bankName} | VALID FOR: ${validFor || 'This transaction only'}
  </text>
  <text x="12" y="596" font-family="monospace" font-size="7.5" fill="rgba(255,255,255,0.7)">
    REF: ADRM-WM-${fingerprint} | ISSUED: ${date} | CITIZEN: ${citizenName ? citizenName.split('(')[0].trim().substring(0, 30) : 'VERIFIED'}
  </text>
  
  <!-- Corner seal top-right -->
  <rect x="660" y="8" width="130" height="52" rx="4" fill="rgba(193,154,107,0.9)" filter="url(#blur-soft)"/>
  <text x="668" y="22" font-family="Arial, sans-serif" font-size="7" font-weight="bold" fill="white">ADRM 2.0 WATERMARKED</text>
  <text x="668" y="34" font-family="monospace" font-size="7" fill="rgba(255,255,255,0.85)">WM: ${fingerprint}</text>
  <text x="668" y="46" font-family="Arial, sans-serif" font-size="6.5" fill="rgba(255,255,255,0.75)">SHA256 Purpose-Locked</text>
  <text x="668" y="56" font-family="Arial, sans-serif" font-size="6" fill="rgba(255,255,255,0.65)">${date}</text>
  
  <!-- Warning overlay if document used elsewhere -->
  <!-- This text is machine-readable via OCR/EXIF mismatch detection -->
  <!-- Invisible-to-casual-viewing steganographic marker -->
  <text x="-9999" y="-9999" id="steg-marker" font-size="1">
    ADRM:${fingerprint}:${bankName}:${purpose}:${issuedAt}
  </text>
</svg>`;
}

/**
 * Generate complete watermark metadata record for a KYC submission.
 * In production: composite this SVG onto the uploaded document server-side.
 */
function issueWatermarkedKYC(dispute, bank, purpose) {
  const issuedAt = new Date().toISOString();
  const fingerprint = generateWatermarkFingerprint({
    disputeId: dispute.id,
    bankName: bank.name,
    purpose,
    citizenName: dispute.victim_name,
    issuedAt,
  });

  const svgWatermark = generateWatermarkSVG({
    disputeId: dispute.id,
    bankName: bank.name,
    purpose,
    citizenName: dispute.victim_name,
    issuedAt,
    validFor: `${dispute.id} Account Unfreeze Only`,
    fingerprint,
  });

  // Generate a machine-readable watermark manifest
  const manifest = {
    watermarkId: `WM-${fingerprint}`,
    disputeId: dispute.id,
    bankName: bank.name,
    bankKey: bank.bank_key,
    cbsSystem: bank.cbs_system,
    purpose,
    citizenName: dispute.victim_name,
    issuedAt,
    validFor: `${dispute.id} — Account Unfreeze`,
    fingerprint,
    algorithm: 'SHA-256 Purpose-Lock',
    reuseDetectionEnabled: true,
    warningMessage: `This document is purpose-locked for ${bank.name} — ${purpose} only. Reuse elsewhere will expose mismatch fingerprint ${fingerprint}.`,
    // Hash of the entire manifest — for integrity verification
    manifestHash: crypto.createHash('sha256').update(
      JSON.stringify({ disputeId: dispute.id, bankName: bank.name, purpose, issuedAt, fingerprint })
    ).digest('hex'),
  };

  return {
    watermarkId: manifest.watermarkId,
    fingerprint,
    svgWatermark,
    manifest,
    issuedAt,
  };
}

/**
 * Detect reuse attempt — check if fingerprint matches claimed context.
 * Called when a document is presented at ANY bank/org in the network.
 */
function detectReuseAttempt(fingerprint, claimedBankName, claimedPurpose, originalManifest) {
  if (!originalManifest) {
    return { detected: true, reason: 'Watermark fingerprint not found in ADRM registry' };
  }

  const bankMismatch = originalManifest.bankName !== claimedBankName;
  const purposeMismatch = originalManifest.purpose !== claimedPurpose;

  if (bankMismatch || purposeMismatch) {
    return {
      detected: true,
      reason: `Purpose-lock violation: Document issued for ${originalManifest.bankName} (${originalManifest.purpose}), presented at ${claimedBankName} (${claimedPurpose})`,
      originalContext: { bank: originalManifest.bankName, purpose: originalManifest.purpose, issuedAt: originalManifest.issuedAt },
      attemptedContext: { bank: claimedBankName, purpose: claimedPurpose },
      fingerprint,
      severity: 'HIGH',
    };
  }

  return { detected: false, message: 'Watermark fingerprint valid for claimed context' };
}

module.exports = { issueWatermarkedKYC, detectReuseAttempt, generateWatermarkFingerprint, generateWatermarkSVG };
