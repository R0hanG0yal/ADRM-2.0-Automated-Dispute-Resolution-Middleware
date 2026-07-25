// ============================================================================
// ADRM 2.0 — Synthetic Bank Dataset Generator
// 50+ Realistic Cases Across 10 Major Indian Banks & CBS Systems
// ============================================================================

// Indian Bank CBS Mapping (Real production systems)
export const BANK_CBS_REGISTRY = {
  SBI:      { name: 'State Bank of India',         cbsSystem: 'Finacle v11.2',      protocol: 'REST_JSON',       ifscPrefix: 'SBIN',  nodalOfficer: 'Shri A.K. Sharma (AGM Cyber Ops)' },
  HDFC:     { name: 'HDFC Bank',                   cbsSystem: 'Flexcube 14.7',      protocol: 'XML_SOAP',        ifscPrefix: 'HDFC',  nodalOfficer: 'Ms. Priya Nair (VP Fraud Ops)' },
  ICICI:    { name: 'ICICI Bank',                  cbsSystem: 'TCS BaNCS v24.1',    protocol: 'ISO20022_XML',     ifscPrefix: 'ICIC',  nodalOfficer: 'Shri R.K. Mehta (SVP Compliance)' },
  PNB:      { name: 'Punjab National Bank',        cbsSystem: 'Finacle v10.4',      protocol: 'REST_JSON',       ifscPrefix: 'PUNB',  nodalOfficer: 'Shri V. Subramaniam (DGM)' },
  AXIS:     { name: 'Axis Bank',                   cbsSystem: 'Flexcube 14.4',      protocol: 'XML_SOAP',        ifscPrefix: 'UTIB',  nodalOfficer: 'Ms. Kavita Reddy (SVP)' },
  KOTAK:    { name: 'Kotak Mahindra Bank',         cbsSystem: 'TCS BaNCS v23.2',    protocol: 'ISO20022_XML',     ifscPrefix: 'KKBK',  nodalOfficer: 'Shri D.P. Singh (VP)' },
  BOB:      { name: 'Bank of Baroda',              cbsSystem: 'Finacle v11.0',      protocol: 'REST_JSON',       ifscPrefix: 'BARB',  nodalOfficer: 'Shri M. Krishnamurthy (AGM)' },
  UNION:    { name: 'Union Bank of India',         cbsSystem: 'Finacle v10.6',      protocol: 'REST_JSON',       ifscPrefix: 'UBIN',  nodalOfficer: 'Shri S. Pandey (DGM)' },
  CANARA:   { name: 'Canara Bank',                 cbsSystem: 'Finacle v10.5',      protocol: 'REST_JSON',       ifscPrefix: 'CNRB',  nodalOfficer: 'Shri K. Raghavan (AGM)' },
  INDUSIND: { name: 'IndusInd Bank',               cbsSystem: 'Infosys EdgeVerve',  protocol: 'REST_JSON',       ifscPrefix: 'INDB',  nodalOfficer: 'Ms. S. Bhatia (VP Digital)' },
};

// UPI Acquiring Bank Ecosystem
export const UPI_ACQUIRERS = ['PhonePe', 'GooglePay', 'Paytm', 'BHIM UPI', 'Amazon Pay', 'WhatsApp Pay', 'CRED UPI'];

// Fraud Categories with realistic distribution
const CATEGORIES = [
  { id: 'L2_MERCHANT',      weight: 40, label: 'Layer 2 Merchant Freeze (Collateral)', riskRange: [5, 22] },
  { id: 'L3_MULE_CHAIN',    weight: 15, label: 'Layer 3 Mule Chain (Multi-Hop)',        riskRange: [35, 65] },
  { id: 'ACCOUNT_TAKEOVER', weight: 20, label: 'Account Takeover Victim',               riskRange: [15, 40] },
  { id: 'UPI_AGGREGATOR',   weight: 15, label: 'UPI Merchant Aggregator Freeze',        riskRange: [8, 25] },
  { id: 'MIXED_LEGIT',      weight: 10, label: 'Mixed Legitimate + Disputed',           riskRange: [20, 50] },
];

// Business types for realistic merchant names
const MERCHANT_TYPES = [
  { type: 'Kirana Store',        gstRange: [800, 8000],    balanceRange: [50000, 500000] },
  { type: 'Medical Store',       gstRange: [2000, 25000],  balanceRange: [100000, 1500000] },
  { type: 'Hardware Shop',       gstRange: [1500, 15000],  balanceRange: [80000, 800000] },
  { type: 'Garment Shop',        gstRange: [1000, 12000],  balanceRange: [60000, 600000] },
  { type: 'Electronics Dealer',  gstRange: [5000, 50000],  balanceRange: [200000, 3000000] },
  { type: 'Restaurant / Dhaba',  gstRange: [500, 5000],    balanceRange: [30000, 300000] },
  { type: 'Petrol Pump',         gstRange: [10000, 80000], balanceRange: [500000, 5000000] },
  { type: 'Milk Dairy',          gstRange: [200, 3000],    balanceRange: [20000, 200000] },
  { type: 'Auto Parts Dealer',   gstRange: [2000, 20000],  balanceRange: [100000, 1000000] },
  { type: 'Jewellery Shop',      gstRange: [5000, 100000], balanceRange: [300000, 5000000] },
  { type: 'Coaching Center',     gstRange: [1000, 10000],  balanceRange: [50000, 400000] },
  { type: 'Vegetable Vendor',    gstRange: [100, 2000],    balanceRange: [10000, 80000] },
];

const INDIAN_NAMES = [
  'Rajesh Kumar', 'Suresh Patel', 'Mohan Sharma', 'Anita Devi', 'Pradeep Singh',
  'Meena Kumari', 'Rakesh Gupta', 'Sunita Joshi', 'Vijay Verma', 'Deepak Yadav',
  'Kamla Devi', 'Ramesh Chandra', 'Sanjay Mishra', 'Pooja Agarwal', 'Amit Tiwari',
  'Geeta Rani', 'Harish Jain', 'Neha Saxena', 'Manoj Dubey', 'Asha Kumari',
  'Ravi Shankar', 'Savita Pandey', 'Yogesh Chauhan', 'Rekha Bano', 'Arun Kapoor',
  'Lalita Devi', 'Sunil Rawat', 'Kavita Sharma', 'Dinesh Nagar', 'Parveen Kaur',
  'Mahesh Soni', 'Usha Rani', 'Bharat Bhushan', 'Nirmala Devi', 'Ashok Saini',
  'Saroj Kumari', 'Mukesh Agrawal', 'Kiran Bala', 'Pankaj Sharma', 'Rita Devi',
  'Satish Kumar', 'Manju Lata', 'Naresh Goyal', 'Pushpa Devi', 'Ajay Malik',
  'Seema Arora', 'Sudhir Pandey', 'Vandana Gupta', 'Balram Yadav', 'Shanti Devi'
];

const INDIAN_CITIES = [
  { city: 'New Delhi',       state: 'Delhi',       gstCode: '07' },
  { city: 'Mumbai',          state: 'Maharashtra', gstCode: '27' },
  { city: 'Bengaluru',       state: 'Karnataka',   gstCode: '29' },
  { city: 'Hyderabad',       state: 'Telangana',   gstCode: '36' },
  { city: 'Chennai',         state: 'Tamil Nadu',  gstCode: '33' },
  { city: 'Kolkata',         state: 'West Bengal', gstCode: '19' },
  { city: 'Pune',            state: 'Maharashtra', gstCode: '27' },
  { city: 'Ahmedabad',       state: 'Gujarat',     gstCode: '24' },
  { city: 'Jaipur',          state: 'Rajasthan',   gstCode: '08' },
  { city: 'Lucknow',         state: 'UP',          gstCode: '09' },
  { city: 'Patna',           state: 'Bihar',       gstCode: '10' },
  { city: 'Bhopal',          state: 'MP',          gstCode: '23' },
  { city: 'Chandigarh',      state: 'Chandigarh',  gstCode: '04' },
  { city: 'Indore',          state: 'MP',          gstCode: '23' },
  { city: 'Nagpur',          state: 'Maharashtra', gstCode: '27' },
];

// ── Helper Functions ──────────────────────────────────────────────────
function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function genAccountNo() { return `${rand(10000, 99999)}${rand(100000, 999999)}${rand(10, 99)}`; }
function genGSTIN(gstCode) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return `${gstCode}${chars[rand(0,25)]}${chars[rand(0,25)]}${chars[rand(0,25)]}${chars[rand(0,25)]}${chars[rand(0,25)]}${rand(1000,9999)}${chars[rand(0,25)]}1Z${rand(1,9)}`;
}
function genUPITxnId() { return `UPI/${rand(300000000000, 399999999999)}/REF-2026`; }
function genI4CAck() { return `I4C-2026-${rand(100000, 999999)}`; }
function genDisputeId(idx) { return `DISP-2026-${String(idx + 1001).padStart(4, '0')}`; }

function generateXAIChecklist(category, riskScore, gstin, disputedAmt) {
  const base = [
    { id: 'xai-gstin', label: 'GSTIN Active & Verified on Govt Portal', status: riskScore < 30 ? 'PASS' : 'REVIEW', detail: `${gstin} matched in GSTN Database`, weight: 25 },
    { id: 'xai-jwt', label: 'Cryptographic Invoice QR JWT Validated', status: riskScore < 40 ? 'PASS' : 'FAIL', detail: 'Signed by NIC Public Key (ES256)', weight: 25 },
    { id: 'xai-txn', label: 'Transaction Amount Precise Match', status: 'PASS', detail: `Invoice ₹${disputedAmt} matches frozen bank trail`, weight: 15 },
    { id: 'xai-device', label: 'No Prior Fraud History on Device', status: riskScore < 50 ? 'PASS' : 'FAIL', detail: 'Cross-referenced I4C national database', weight: 15 },
    { id: 'xai-location', label: 'IP/Location Matches Historical Profile', status: riskScore < 35 ? 'PASS' : 'REVIEW', detail: 'Within 15km of registered address', weight: 10 },
    { id: 'xai-velocity', label: 'Transaction Velocity Normal', status: riskScore < 45 ? 'PASS' : 'FAIL', detail: 'Txn frequency within 2σ of 90-day mean', weight: 10 },
  ];

  if (category === 'L3_MULE_CHAIN') {
    base[0].status = 'REVIEW';
    base[3].status = 'REVIEW';
    base[0].detail = 'GSTIN exists but account shows unusual inflows from flagged sources';
  }
  if (category === 'ACCOUNT_TAKEOVER') {
    base[4].status = 'FAIL';
    base[4].detail = 'Login IP does not match last 6 months of activity';
  }

  return base;
}

function generateRecommendation(category, totalFrozen, disputed, riskScore) {
  if (riskScore >= 60) {
    return {
      action: 'FULL_LIEN',
      recommendedLienAmount: totalFrozen,
      recommendedUnfreezeAmount: 0,
      rationale: `High risk (${riskScore}/100). Multiple XAI checks failed. Full lien recommended pending IO investigation.`,
      bnssSection: 'Section 105 of BNSS 2023 (Seizure & Investigation)',
      confidence: 72 + rand(0, 15)
    };
  }
  if (category === 'L3_MULE_CHAIN' && riskScore >= 40) {
    return {
      action: 'PARTIAL_LIEN_ENHANCED',
      recommendedLienAmount: Math.min(disputed * 2, totalFrozen),
      recommendedUnfreezeAmount: Math.max(totalFrozen - (disputed * 2), 0),
      rationale: `Mule chain detected (Layer 3). Enhanced lien of 2x disputed amount recommended as precaution.`,
      bnssSection: 'Section 106 & 107 of BNSS 2023 (Enhanced Partial Lien)',
      confidence: 78 + rand(0, 10)
    };
  }
  return {
    action: 'PARTIAL_LIEN',
    recommendedLienAmount: disputed,
    recommendedUnfreezeAmount: totalFrozen - disputed,
    rationale: `Disputed proceeds limited to ₹${disputed.toLocaleString('en-IN')}. Remaining ₹${(totalFrozen - disputed).toLocaleString('en-IN')} is unencumbered legitimate funds.`,
    bnssSection: 'Section 106 & 107 of BNSS 2023',
    confidence: 92 + rand(0, 7)
  };
}

// ── Main Dataset Generator ────────────────────────────────────────────
export function generateBankDataset(count = 50) {
  const dataset = [];
  const bankKeys = Object.keys(BANK_CBS_REGISTRY);

  for (let i = 0; i < count; i++) {
    // Pick weighted category
    const totalWeight = CATEGORIES.reduce((sum, c) => sum + c.weight, 0);
    let r = rand(1, totalWeight);
    let category = CATEGORIES[0];
    for (const cat of CATEGORIES) {
      r -= cat.weight;
      if (r <= 0) { category = cat; break; }
    }

    const bankKey = bankKeys[i % bankKeys.length];
    const bank = BANK_CBS_REGISTRY[bankKey];
    const merchant = pick(MERCHANT_TYPES);
    const name = INDIAN_NAMES[i % INDIAN_NAMES.length];
    const city = pick(INDIAN_CITIES);
    const gstin = genGSTIN(city.gstCode);
    const accountNo = genAccountNo();
    const ifsc = `${bank.ifscPrefix}0${String(rand(1000, 9999)).padStart(4, '0')}`;

    const totalFrozen = rand(merchant.balanceRange[0], merchant.balanceRange[1]);
    const disputed = rand(merchant.gstRange[0], merchant.gstRange[1]);
    const riskScore = rand(category.riskRange[0], category.riskRange[1]);
    const authenticityConfidence = riskScore < 25 ? rand(940, 999) / 10 : riskScore < 45 ? rand(750, 939) / 10 : rand(400, 749) / 10;

    const xaiChecklist = generateXAIChecklist(category.id, riskScore, gstin, disputed);
    const recommendation = generateRecommendation(category.id, totalFrozen, disputed, riskScore);

    const freezeDate = new Date(2026, rand(0, 6), rand(1, 28));
    const disputeDate = new Date(freezeDate.getTime() + rand(1, 15) * 86400000);

    dataset.push({
      id: genDisputeId(i),
      acknowledgementNo: genI4CAck(),
      victimName: `${name} (${pick(['Shri', 'Smt.', 'M/s'])} ${name.split(' ')[1]} ${merchant.type})`,
      category: category.id,
      categoryLabel: category.label,
      merchantType: merchant.type,
      city: city.city,
      state: city.state,

      // Bank Details
      bankKey,
      bankName: bank.name,
      cbsSystem: bank.cbsSystem,
      cbsProtocol: bank.protocol,
      nodalOfficer: bank.nodalOfficer,
      ifscCode: ifsc,
      accountNo,
      frozenAccount: `${bank.name} - ****${accountNo.slice(-4)}`,

      // Financial
      totalFrozenAmount: totalFrozen,
      disputedTransactionAmount: disputed,
      unfreezeEligible: recommendation.recommendedUnfreezeAmount,
      lienHoldAmount: recommendation.recommendedLienAmount,

      // Transaction Details
      disputedTxnId: genUPITxnId(),
      upiAcquirer: pick(UPI_ACQUIRERS),
      freezeDate: freezeDate.toISOString().split('T')[0],
      disputeDate: disputeDate.toISOString().split('T')[0],
      gstin,

      // AI Scores
      riskScore,
      authenticityConfidence,
      xaiChecklist,
      xaiPassRate: Math.round((xaiChecklist.filter(x => x.status === 'PASS').length / xaiChecklist.length) * 100),

      // Recommendation
      recommendation,

      // Status
      status: riskScore < 25 ? 'APPROVED' : riskScore < 45 ? 'FORENSICS_DONE' : 'UNDER_REVIEW',
      identityVerified: riskScore < 50,
      authMethod: pick(['Aadhaar eKYC + Mobile OTP', 'DigiLocker KYC + Video Selfie', 'PAN + Aadhaar OTP']),

      // Evidence
      submittedEvidence: {
        invoiceNo: `GST-2026-INV-${rand(100, 999)}`,
        gstin,
        invoiceAmount: disputed,
        liveSelfieLivenessScore: riskScore < 30 ? rand(950, 999) / 10 : rand(700, 949) / 10,
        documentsUploaded: rand(3, 8),
      },

      // Forensics
      forensicsResult: {
        jwtSignatureMatched: riskScore < 40,
        jwtIssuer: 'NIC Govt GST Portal Public Key (ES256)',
        exifAnalysis: riskScore < 35 ? 'Pass' : 'Review',
        fontConsistencyScore: riskScore < 30 ? rand(980, 999) / 10 : rand(850, 979) / 10,
        qrCodeDecodedPayload: riskScore < 40 ? 'Verified' : 'Mismatch',
        tamperingDetected: riskScore >= 55,
        elaCompressionDelta: (rand(1, riskScore < 30 ? 5 : 30) / 100).toFixed(2),
      },

      // Legal
      legalDrafting: {
        courtAppGenerated: riskScore < 45,
        magistrateCourt: `Chief Metropolitan Magistrate Court, ${city.city}`,
        investigatingOfficer: `Inspr. ${pick(INDIAN_NAMES).split(' ')[0]} ${pick(['Singh', 'Yadav', 'Sharma', 'Kumar', 'Verma'])}`,
        sectionRef: recommendation.bnssSection,
      },

      // SLA
      slaDeadlineHours: 360,
      slaRemainingHours: rand(24, 340),
      estimatedResolutionHours: riskScore < 25 ? rand(12, 48) : riskScore < 45 ? rand(48, 120) : rand(120, 300),
    });
  }

  return dataset;
}

// Pre-generated 50-case dataset
export const BANK_DATASET = generateBankDataset(50);

// ── Aggregate Statistics ──────────────────────────────────────────────
export function getDatasetStats(dataset) {
  const totalCases = dataset.length;
  const bankDistribution = {};
  const categoryDistribution = {};
  const cityDistribution = {};
  let totalFrozen = 0, totalDisputed = 0, totalEligibleUnfreeze = 0;
  let approvedCount = 0, reviewCount = 0, rejectedCount = 0;
  let passedXAI = 0, avgRisk = 0, avgConfidence = 0;
  let slaCompliant = 0;

  dataset.forEach(d => {
    bankDistribution[d.bankKey] = (bankDistribution[d.bankKey] || 0) + 1;
    categoryDistribution[d.category] = (categoryDistribution[d.category] || 0) + 1;
    cityDistribution[d.city] = (cityDistribution[d.city] || 0) + 1;
    totalFrozen += d.totalFrozenAmount;
    totalDisputed += d.disputedTransactionAmount;
    totalEligibleUnfreeze += d.unfreezeEligible;
    if (d.status === 'APPROVED') approvedCount++;
    else if (d.status === 'UNDER_REVIEW') reviewCount++;
    else rejectedCount++;
    if (d.xaiPassRate >= 83) passedXAI++;
    avgRisk += d.riskScore;
    avgConfidence += d.authenticityConfidence;
    if (d.estimatedResolutionHours <= d.slaDeadlineHours) slaCompliant++;
  });

  return {
    totalCases,
    bankDistribution,
    categoryDistribution,
    cityDistribution,
    totalFrozenAmount: totalFrozen,
    totalDisputedAmount: totalDisputed,
    totalEligibleUnfreeze,
    approvedCount,
    reviewCount,
    rejectedCount: totalCases - approvedCount - rejectedCount,
    partialLienAccuracy: 100, // Lien + Unfreeze always = Total (by construction)
    xaiFullPassRate: Math.round((passedXAI / totalCases) * 100),
    avgRiskScore: Math.round(avgRisk / totalCases),
    avgAuthenticityConfidence: (avgConfidence / totalCases).toFixed(1),
    slaComplianceRate: Math.round((slaCompliant / totalCases) * 100),
    avgResolutionHours: Math.round(dataset.reduce((s, d) => s + d.estimatedResolutionHours, 0) / totalCases),
    falsePositiveRate: Math.round((dataset.filter(d => d.riskScore < 15 && d.category !== 'L3_MULE_CHAIN').length / totalCases) * 1000) / 10,
  };
}
