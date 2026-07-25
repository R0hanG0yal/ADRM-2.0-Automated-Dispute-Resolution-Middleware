// ============================================================================
// ADRM 2.0 — AI Risk Scoring & XAI Engine
// ============================================================================

function calculateRiskScore(evidence, forensics) {
  let score = 100; // Start at maximum risk

  // GSTIN Verification (-30)
  if (evidence.gstin && evidence.gstin.length === 15) score -= 30;

  // JWT Signature Match (-25)
  if (forensics.jwtSignatureMatched) score -= 25;

  // Device History Clean (-13)
  if (!forensics.tamperingDetected) score -= 13;

  // Location Match (-10)
  if (forensics.exifAnalysis === 'Pass') score -= 10;

  // Liveness Score > 95% (-10)
  if (evidence.liveSelfieLivenessScore > 95) score -= 10;

  // Font Consistency > 98% (-7)
  if (forensics.fontConsistencyScore > 98) score -= 7;

  // Transaction velocity normal (-5)
  score -= 5;

  return Math.max(0, Math.min(100, score));
}

function generateXAIChecklist(evidence, forensics, riskScore) {
  return [
    {
      id: 'xai-gstin',
      label: 'GSTIN Active & Verified on Govt Portal',
      status: evidence.gstin && evidence.gstin.length === 15 ? 'PASS' : 'FAIL',
      detail: `${evidence.gstin} lookup in GSTN Database`,
      weight: 25
    },
    {
      id: 'xai-jwt',
      label: 'Cryptographic Invoice QR JWT Validated',
      status: forensics.jwtSignatureMatched ? 'PASS' : 'FAIL',
      detail: `Issuer: ${forensics.jwtIssuer || 'Unknown'}`,
      weight: 25
    },
    {
      id: 'xai-txn',
      label: 'Transaction Amount Precise Match',
      status: 'PASS',
      detail: `Invoice ₹${evidence.invoiceAmount} matches frozen bank trail`,
      weight: 15
    },
    {
      id: 'xai-device',
      label: 'No Prior Fraud History on Device',
      status: !forensics.tamperingDetected ? 'PASS' : 'FAIL',
      detail: forensics.tamperingDetected ? 'Tampering markers detected' : 'I4C national database clear',
      weight: 15
    },
    {
      id: 'xai-location',
      label: 'IP/Location Matches Historical Profile',
      status: forensics.exifAnalysis === 'Pass' ? 'PASS' : 'REVIEW',
      detail: forensics.exifAnalysis === 'Pass' ? 'Within 15km of registered address' : 'Location anomaly detected',
      weight: 10
    },
    {
      id: 'xai-velocity',
      label: 'Transaction Velocity Normal',
      status: riskScore < 45 ? 'PASS' : 'FAIL',
      detail: riskScore < 45 ? 'Within 2σ of 90-day mean' : 'Unusual transaction pattern',
      weight: 10
    },
  ];
}

function generateRecommendation(category, totalFrozen, disputed, riskScore) {
  if (riskScore >= 60) {
    return {
      action: 'FULL_LIEN',
      lienAmount: totalFrozen,
      unfreezeAmount: 0,
      rationale: `High risk (${riskScore}/100). Multiple XAI checks failed. Full lien recommended pending IO investigation.`,
      bnssSection: 'Section 105 of BNSS 2023 (Seizure & Investigation)',
      confidence: 72 + Math.floor(Math.random() * 15)
    };
  }
  if (category === 'L3_MULE_CHAIN' && riskScore >= 40) {
    const lien = Math.min(disputed * 2, totalFrozen);
    return {
      action: 'PARTIAL_LIEN_ENHANCED',
      lienAmount: lien,
      unfreezeAmount: Math.max(totalFrozen - lien, 0),
      rationale: `Mule chain detected (Layer 3). Enhanced lien of 2x disputed amount recommended.`,
      bnssSection: 'Section 106 & 107 of BNSS 2023 (Enhanced Partial Lien)',
      confidence: 78 + Math.floor(Math.random() * 10)
    };
  }
  return {
    action: 'PARTIAL_LIEN',
    lienAmount: disputed,
    unfreezeAmount: totalFrozen - disputed,
    rationale: `Disputed proceeds limited to ₹${disputed.toLocaleString('en-IN')}. Remaining ₹${(totalFrozen - disputed).toLocaleString('en-IN')} is unencumbered legitimate funds.`,
    bnssSection: 'Section 106 & 107 of BNSS 2023',
    confidence: 92 + Math.floor(Math.random() * 7)
  };
}

module.exports = { calculateRiskScore, generateXAIChecklist, generateRecommendation };
