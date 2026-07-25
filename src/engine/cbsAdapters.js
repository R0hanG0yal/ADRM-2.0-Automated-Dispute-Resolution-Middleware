// ============================================================================
// ADRM 2.0 — Core Banking System (CBS) Adapter Engine
// Generates bank-specific API payloads for Finacle, Flexcube, TCS BaNCS
// ============================================================================

import { BANK_CBS_REGISTRY } from '../data/bankDataset';

// ── Finacle REST JSON Adapter (SBI, PNB, BoB, Union, Canara) ──────────
function generateFinaclePayload(dispute) {
  return {
    _format: 'Finacle REST API v11.x (Infosys)',
    _protocol: 'HTTPS REST / JSON',
    _endpoint: '/api/v2/accounts/lien-management',
    header: {
      messageId: `ADRM-${dispute.id}-${Date.now()}`,
      channelId: 'ADRM_MIDDLEWARE_L6',
      bankId: dispute.bankKey + '_IN',
      branchCode: dispute.ifscCode,
      userId: 'ADRM_SYS_USER',
      timestamp: new Date().toISOString(),
      hsmSignature: `HS256:${generateHexHash(32)}`,
      correlationId: dispute.acknowledgementNo,
    },
    accountOperation: {
      operationType: 'PARTIAL_LIEN_MODIFY',
      accountNumber: dispute.accountNo,
      ifscCode: dispute.ifscCode,
      accountHolderName: dispute.victimName.split('(')[0].trim(),
      currentFreeze: {
        freezeType: 'FULL_DEBIT_FREEZE',
        freezeRefNo: `I4C-FRZ-${dispute.acknowledgementNo}`,
        frozenBalance: dispute.totalFrozenAmount,
        freezeDate: dispute.freezeDate,
      },
      requestedAction: {
        newFreezeType: dispute.recommendation.action === 'FULL_LIEN' ? 'FULL_DEBIT_FREEZE' : 'PARTIAL_LIEN',
        lienAmount: dispute.lienHoldAmount,
        releaseAmount: dispute.unfreezeEligible,
        releaseType: 'DEBIT_CREDIT_ENABLED',
        effectiveDate: new Date().toISOString().split('T')[0],
      },
      legalReference: {
        bnssSection: dispute.recommendation.bnssSection,
        magistrateOrderRef: dispute.legalDrafting.courtAppGenerated ? `MO-${dispute.id}` : null,
        investigatingOfficer: dispute.legalDrafting.investigatingOfficer,
        policeStation: `Cyber Cell, ${dispute.city}`,
      },
    },
    auditTrail: {
      adrmDisputeId: dispute.id,
      aiRiskScore: dispute.riskScore,
      xaiChecklistPassRate: dispute.xaiPassRate + '%',
      ioApprovalTimestamp: new Date().toISOString(),
      nodalOfficerName: dispute.nodalOfficer,
    },
  };
}

// ── Flexcube XML/SOAP Adapter (HDFC, Axis) ────────────────────────────
function generateFlexcubePayload(dispute) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"
               xmlns:fcub="http://fcubs.ofss.net/service/FCUBSLienService">
  <soap:Header>
    <wsse:Security xmlns:wsse="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-wssecurity-secext-1.0.xsd">
      <wsse:UsernameToken>
        <wsse:Username>ADRM_MIDDLEWARE_L6</wsse:Username>
        <wsu:Created>${new Date().toISOString()}</wsu:Created>
      </wsse:UsernameToken>
      <ds:Signature xmlns:ds="http://www.w3.org/2000/09/xmldsig#">
        <ds:SignatureValue>${generateHexHash(64)}</ds:SignatureValue>
        <ds:KeyInfo>HSM-ECDSA-P256</ds:KeyInfo>
      </ds:Signature>
    </wsse:Security>
  </soap:Header>
  <soap:Body>
    <fcub:ModifyAccountLien>
      <fcub:HEADER>
        <fcub:SOURCE>ADRM_2.0</fcub:SOURCE>
        <fcub:BRANCH>${dispute.ifscCode}</fcub:BRANCH>
        <fcub:UBRID>${dispute.bankKey}_IN</fcub:UBRID>
        <fcub:MSGID>ADRM-${dispute.id}-${Date.now()}</fcub:MSGID>
      </fcub:HEADER>
      <fcub:BODY>
        <fcub:ACCNO>${dispute.accountNo}</fcub:ACCNO>
        <fcub:ACCNAME>${escapeXml(dispute.victimName.split('(')[0].trim())}</fcub:ACCNAME>
        <fcub:CUST_CATEGORY>MERCHANT</fcub:CUST_CATEGORY>
        <fcub:LIEN_ACTION>${dispute.recommendation.action === 'FULL_LIEN' ? 'MAINTAIN_FULL' : 'MODIFY_PARTIAL'}</fcub:LIEN_ACTION>
        <fcub:ORIGINAL_FREEZE>
          <fcub:FREEZE_TYPE>FULL_DEBIT</fcub:FREEZE_TYPE>
          <fcub:FREEZE_AMOUNT>${dispute.totalFrozenAmount}</fcub:FREEZE_AMOUNT>
          <fcub:FREEZE_REF>I4C-FRZ-${dispute.acknowledgementNo}</fcub:FREEZE_REF>
        </fcub:ORIGINAL_FREEZE>
        <fcub:PARTIAL_LIEN>
          <fcub:LIEN_HOLD_AMOUNT>${dispute.lienHoldAmount}</fcub:LIEN_HOLD_AMOUNT>
          <fcub:RELEASE_AMOUNT>${dispute.unfreezeEligible}</fcub:RELEASE_AMOUNT>
          <fcub:EFFECTIVE_DATE>${new Date().toISOString().split('T')[0]}</fcub:EFFECTIVE_DATE>
        </fcub:PARTIAL_LIEN>
        <fcub:LEGAL_REF>
          <fcub:BNSS_SECTION>${escapeXml(dispute.recommendation.bnssSection)}</fcub:BNSS_SECTION>
          <fcub:IO_NAME>${escapeXml(dispute.legalDrafting.investigatingOfficer)}</fcub:IO_NAME>
          <fcub:POLICE_ACK>${dispute.acknowledgementNo}</fcub:POLICE_ACK>
        </fcub:LEGAL_REF>
      </fcub:BODY>
    </fcub:ModifyAccountLien>
  </soap:Body>
</soap:Envelope>`;
}

// ── TCS BaNCS ISO 20022 Adapter (ICICI, Kotak) ───────────────────────
function generateBaNCSPayload(dispute) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.060.001.05"
          xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <AcctRptgReq>
    <GrpHdr>
      <MsgId>ADRM-${dispute.id}-${Date.now()}</MsgId>
      <CreDtTm>${new Date().toISOString()}</CreDtTm>
      <MsgSndr>
        <Id><OrgId><Othr><Id>ADRM_MIDDLEWARE</Id></Othr></OrgId></Id>
      </MsgSndr>
    </GrpHdr>
    <RptgReq>
      <Acct>
        <Id><Othr><Id>${dispute.accountNo}</Id></Othr></Id>
        <Svcr><FinInstnId>
          <BICFI>${dispute.ifscCode}</BICFI>
          <Nm>${escapeXml(dispute.bankName)}</Nm>
        </FinInstnId></Svcr>
      </Acct>
      <AcctOwnr>
        <Nm>${escapeXml(dispute.victimName.split('(')[0].trim())}</Nm>
        <Id><OrgId><Othr>
          <Id>${dispute.gstin}</Id>
          <SchmeNm><Cd>GSTIN</Cd></SchmeNm>
        </Othr></OrgId></Id>
      </AcctOwnr>
      <!-- ADRM Lien Modification Extension (ISO 20022 Supplementary Data) -->
      <SplmtryData>
        <Envlp>
          <ADRMLienMod>
            <DisputeId>${dispute.id}</DisputeId>
            <AckNo>${dispute.acknowledgementNo}</AckNo>
            <OrigFreeze>
              <TtlAmt Ccy="INR">${dispute.totalFrozenAmount}</TtlAmt>
              <FrzRef>I4C-FRZ-${dispute.acknowledgementNo}</FrzRef>
            </OrigFreeze>
            <LienAction>${dispute.recommendation.action}</LienAction>
            <LienHoldAmt Ccy="INR">${dispute.lienHoldAmount}</LienHoldAmt>
            <ReleaseAmt Ccy="INR">${dispute.unfreezeEligible}</ReleaseAmt>
            <LegalRef>
              <BNSSSection>${escapeXml(dispute.recommendation.bnssSection)}</BNSSSection>
              <IOName>${escapeXml(dispute.legalDrafting.investigatingOfficer)}</IOName>
            </LegalRef>
            <AIAudit>
              <RiskScore>${dispute.riskScore}</RiskScore>
              <XAIPassRate>${dispute.xaiPassRate}</XAIPassRate>
              <Confidence>${dispute.authenticityConfidence}</Confidence>
            </AIAudit>
          </ADRMLienMod>
        </Envlp>
      </SplmtryData>
    </RptgReq>
  </AcctRptgReq>
</Document>`;
}

// ── Unified CBS Adapter Interface ─────────────────────────────────────
export function generateCBSPayload(dispute) {
  const protocol = dispute.cbsProtocol;
  if (protocol === 'REST_JSON') return { type: 'json', payload: generateFinaclePayload(dispute) };
  if (protocol === 'XML_SOAP') return { type: 'xml', payload: generateFlexcubePayload(dispute) };
  if (protocol === 'ISO20022_XML') return { type: 'xml', payload: generateBaNCSPayload(dispute) };
  return { type: 'json', payload: generateFinaclePayload(dispute) };
}

// ── Payload Schema Validator ──────────────────────────────────────────
export function validateCBSPayload(dispute) {
  const checks = [];

  // 1. Financial Integrity (Lien + Unfreeze = Total)
  const lienPlusUnfreeze = dispute.lienHoldAmount + dispute.unfreezeEligible;
  checks.push({
    check: 'Financial Integrity (Lien + Release = Total)',
    expected: dispute.totalFrozenAmount,
    actual: lienPlusUnfreeze,
    passed: lienPlusUnfreeze === dispute.totalFrozenAmount,
    severity: 'CRITICAL',
  });

  // 2. IFSC Format Validation
  const ifscValid = /^[A-Z]{4}0[A-Z0-9]{6}$/.test(dispute.ifscCode);
  checks.push({
    check: 'IFSC Code Format (RBI Standard)',
    expected: 'XXXX0XXXXXX',
    actual: dispute.ifscCode,
    passed: ifscValid,
    severity: 'HIGH',
  });

  // 3. GSTIN Format Validation
  const gstValid = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]1Z[0-9]$/.test(dispute.gstin);
  checks.push({
    check: 'GSTIN Format (GST Council Standard)',
    expected: '##XXXXX####X1Z#',
    actual: dispute.gstin,
    passed: gstValid,
    severity: 'MEDIUM',
  });

  // 4. Account Number Validity
  const accValid = dispute.accountNo && dispute.accountNo.length >= 9 && dispute.accountNo.length <= 18;
  checks.push({
    check: 'Account Number Length (9-18 digits)',
    expected: '9-18 digits',
    actual: `${dispute.accountNo?.length || 0} digits`,
    passed: accValid,
    severity: 'CRITICAL',
  });

  // 5. BNSS Section Reference
  const bnssValid = dispute.recommendation.bnssSection && dispute.recommendation.bnssSection.includes('BNSS');
  checks.push({
    check: 'BNSS Legal Section Referenced',
    expected: 'Contains BNSS reference',
    actual: dispute.recommendation.bnssSection,
    passed: bnssValid,
    severity: 'HIGH',
  });

  // 6. CBS Protocol Compatibility
  const protocolValid = ['REST_JSON', 'XML_SOAP', 'ISO20022_XML'].includes(dispute.cbsProtocol);
  checks.push({
    check: 'CBS Protocol Supported',
    expected: 'REST_JSON | XML_SOAP | ISO20022_XML',
    actual: dispute.cbsProtocol,
    passed: protocolValid,
    severity: 'CRITICAL',
  });

  // 7. Lien Amount ≤ Total Frozen
  checks.push({
    check: 'Lien Amount ≤ Total Frozen Balance',
    expected: `≤ ₹${dispute.totalFrozenAmount.toLocaleString('en-IN')}`,
    actual: `₹${dispute.lienHoldAmount.toLocaleString('en-IN')}`,
    passed: dispute.lienHoldAmount <= dispute.totalFrozenAmount,
    severity: 'CRITICAL',
  });

  // 8. XAI Checklist Completeness
  const xaiComplete = dispute.xaiChecklist && dispute.xaiChecklist.length >= 4;
  checks.push({
    check: 'XAI Checklist Has ≥ 4 Checkpoints',
    expected: '≥ 4 checks',
    actual: `${dispute.xaiChecklist?.length || 0} checks`,
    passed: xaiComplete,
    severity: 'MEDIUM',
  });

  return {
    disputeId: dispute.id,
    bankName: dispute.bankName,
    cbsSystem: dispute.cbsSystem,
    totalChecks: checks.length,
    passedChecks: checks.filter(c => c.passed).length,
    failedChecks: checks.filter(c => !c.passed).length,
    overallPass: checks.every(c => c.passed),
    checks,
  };
}

// ── Run Full Validation Suite ─────────────────────────────────────────
export function runFullValidation(dataset) {
  const results = dataset.map(d => validateCBSPayload(d));
  const totalChecks = results.reduce((s, r) => s + r.totalChecks, 0);
  const totalPassed = results.reduce((s, r) => s + r.passedChecks, 0);

  // Bank-wise pass rate
  const bankPassRates = {};
  Object.keys(BANK_CBS_REGISTRY).forEach(key => {
    const bankResults = results.filter(r => r.bankName === BANK_CBS_REGISTRY[key].name);
    if (bankResults.length > 0) {
      const bp = bankResults.reduce((s, r) => s + r.passedChecks, 0);
      const bt = bankResults.reduce((s, r) => s + r.totalChecks, 0);
      bankPassRates[key] = { bank: BANK_CBS_REGISTRY[key].name, cbs: BANK_CBS_REGISTRY[key].cbsSystem, protocol: BANK_CBS_REGISTRY[key].protocol, cases: bankResults.length, passRate: Math.round((bp / bt) * 100), totalChecks: bt, passedChecks: bp };
    }
  });

  return {
    totalCases: dataset.length,
    totalChecks,
    totalPassed,
    totalFailed: totalChecks - totalPassed,
    overallPassRate: Math.round((totalPassed / totalChecks) * 100),
    allPassed: results.every(r => r.overallPass),
    bankPassRates,
    results,
  };
}

// ── Helpers ───────────────────────────────────────────────────────────
function generateHexHash(length) {
  const chars = '0123456789abcdef';
  let hash = '';
  for (let i = 0; i < length; i++) hash += chars[Math.floor(Math.random() * 16)];
  return hash;
}

function escapeXml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
