// ============================================================================
// ADRM 2.0 — CBS Payload Generator (Server-Side)
// Generates Finacle / Flexcube / TCS BaNCS payloads
// ============================================================================
const crypto = require('crypto');

function generateHSMSignature() {
  return crypto.randomBytes(32).toString('hex');
}

function generateFinaclePayload(dispute, bank) {
  return {
    _format: `Finacle REST API (${bank.cbs_system})`,
    _protocol: 'HTTPS REST / JSON',
    _endpoint: '/api/v2/accounts/lien-management',
    header: {
      messageId: `ADRM-${dispute.id}-${Date.now()}`,
      channelId: 'ADRM_MIDDLEWARE_L6',
      bankId: bank.bank_key + '_IN',
      branchCode: dispute.ifsc_code,
      userId: 'ADRM_SYS_USER',
      timestamp: new Date().toISOString(),
      hsmSignature: `HS256:${generateHSMSignature()}`,
      correlationId: dispute.acknowledgement_no,
    },
    accountOperation: {
      operationType: 'PARTIAL_LIEN_MODIFY',
      accountNumber: dispute.account_no,
      ifscCode: dispute.ifsc_code,
      accountHolderName: dispute.victim_name.split('(')[0].trim(),
      currentFreeze: {
        freezeType: 'FULL_DEBIT_FREEZE',
        freezeRefNo: `I4C-FRZ-${dispute.acknowledgement_no}`,
        frozenBalance: dispute.total_frozen_amount,
        freezeDate: dispute.freeze_date,
      },
      requestedAction: {
        newFreezeType: dispute.recommendation_action === 'FULL_LIEN' ? 'FULL_DEBIT_FREEZE' : 'PARTIAL_LIEN',
        lienAmount: dispute.lien_hold_amount,
        releaseAmount: dispute.unfreeze_eligible,
        releaseType: 'DEBIT_CREDIT_ENABLED',
        effectiveDate: new Date().toISOString().split('T')[0],
      },
      legalReference: {
        bnssSection: dispute.recommendation_bnss_section,
        magistrateOrderRef: dispute.court_app_generated ? `MO-${dispute.id}` : null,
        investigatingOfficer: dispute.investigating_officer,
      },
    },
    auditTrail: {
      adrmDisputeId: dispute.id,
      aiRiskScore: dispute.risk_score,
      xaiPassRate: dispute.xai_pass_rate + '%',
      ioApprovalTimestamp: new Date().toISOString(),
    },
  };
}

function escapeXml(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

function generateFlexcubePayload(dispute, bank) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"
               xmlns:fcub="http://fcubs.ofss.net/service/FCUBSLienService">
  <soap:Header>
    <wsse:Security xmlns:wsse="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-wssecurity-secext-1.0.xsd">
      <ds:Signature>
        <ds:SignatureValue>${generateHSMSignature()}</ds:SignatureValue>
        <ds:KeyInfo>HSM-ECDSA-P256</ds:KeyInfo>
      </ds:Signature>
    </wsse:Security>
  </soap:Header>
  <soap:Body>
    <fcub:ModifyAccountLien>
      <fcub:HEADER>
        <fcub:SOURCE>ADRM_2.0</fcub:SOURCE>
        <fcub:BRANCH>${dispute.ifsc_code}</fcub:BRANCH>
        <fcub:UBRID>${bank.bank_key}_IN</fcub:UBRID>
        <fcub:MSGID>ADRM-${dispute.id}-${Date.now()}</fcub:MSGID>
      </fcub:HEADER>
      <fcub:BODY>
        <fcub:ACCNO>${dispute.account_no}</fcub:ACCNO>
        <fcub:ACCNAME>${escapeXml(dispute.victim_name.split('(')[0].trim())}</fcub:ACCNAME>
        <fcub:LIEN_ACTION>${dispute.recommendation_action === 'FULL_LIEN' ? 'MAINTAIN_FULL' : 'MODIFY_PARTIAL'}</fcub:LIEN_ACTION>
        <fcub:ORIGINAL_FREEZE>
          <fcub:FREEZE_AMOUNT>${dispute.total_frozen_amount}</fcub:FREEZE_AMOUNT>
          <fcub:FREEZE_REF>I4C-FRZ-${dispute.acknowledgement_no}</fcub:FREEZE_REF>
        </fcub:ORIGINAL_FREEZE>
        <fcub:PARTIAL_LIEN>
          <fcub:LIEN_HOLD>${dispute.lien_hold_amount}</fcub:LIEN_HOLD>
          <fcub:RELEASE>${dispute.unfreeze_eligible}</fcub:RELEASE>
        </fcub:PARTIAL_LIEN>
        <fcub:LEGAL_REF>
          <fcub:BNSS>${escapeXml(dispute.recommendation_bnss_section)}</fcub:BNSS>
          <fcub:IO>${escapeXml(dispute.investigating_officer)}</fcub:IO>
        </fcub:LEGAL_REF>
      </fcub:BODY>
    </fcub:ModifyAccountLien>
  </soap:Body>
</soap:Envelope>`;
}

function generateBaNCSPayload(dispute, bank) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.060.001.05">
  <AcctRptgReq>
    <GrpHdr>
      <MsgId>ADRM-${dispute.id}-${Date.now()}</MsgId>
      <CreDtTm>${new Date().toISOString()}</CreDtTm>
    </GrpHdr>
    <RptgReq>
      <Acct>
        <Id><Othr><Id>${dispute.account_no}</Id></Othr></Id>
        <Svcr><FinInstnId>
          <BICFI>${dispute.ifsc_code}</BICFI>
          <Nm>${escapeXml(bank.name)}</Nm>
        </FinInstnId></Svcr>
      </Acct>
      <AcctOwnr>
        <Nm>${escapeXml(dispute.victim_name.split('(')[0].trim())}</Nm>
        <Id><OrgId><Othr><Id>${dispute.gstin}</Id><SchmeNm><Cd>GSTIN</Cd></SchmeNm></Othr></OrgId></Id>
      </AcctOwnr>
      <SplmtryData><Envlp><ADRMLienMod>
        <DisputeId>${dispute.id}</DisputeId>
        <LienAction>${dispute.recommendation_action}</LienAction>
        <LienHoldAmt Ccy="INR">${dispute.lien_hold_amount}</LienHoldAmt>
        <ReleaseAmt Ccy="INR">${dispute.unfreeze_eligible}</ReleaseAmt>
        <BNSSSection>${escapeXml(dispute.recommendation_bnss_section)}</BNSSSection>
        <RiskScore>${dispute.risk_score}</RiskScore>
      </ADRMLienMod></Envlp></SplmtryData>
    </RptgReq>
  </AcctRptgReq>
</Document>`;
}

function generatePayload(dispute, bank) {
  const protocol = bank.protocol;
  if (protocol === 'REST_JSON') return { type: 'json', payload: generateFinaclePayload(dispute, bank) };
  if (protocol === 'XML_SOAP') return { type: 'xml', payload: generateFlexcubePayload(dispute, bank) };
  if (protocol === 'ISO20022_XML') return { type: 'xml', payload: generateBaNCSPayload(dispute, bank) };
  return { type: 'json', payload: generateFinaclePayload(dispute, bank) };
}

module.exports = { generatePayload, generateHSMSignature };
