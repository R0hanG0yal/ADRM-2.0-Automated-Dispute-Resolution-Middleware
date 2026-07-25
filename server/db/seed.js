// ============================================================================
// ADRM 2.0 — Database Seeder (10 Banks + 50 Synthetic Dispute Cases)
// ============================================================================
const { getDb, saveDb } = require('./database');

const BANKS = [
  { bank_key: 'SBI',      name: 'State Bank of India',         cbs_system: 'Finacle v11.2',      protocol: 'REST_JSON',    ifsc_prefix: 'SBIN',  nodal_officer: 'Shri A.K. Sharma (AGM Cyber Ops)' },
  { bank_key: 'HDFC',     name: 'HDFC Bank',                   cbs_system: 'Flexcube 14.7',      protocol: 'XML_SOAP',     ifsc_prefix: 'HDFC',  nodal_officer: 'Ms. Priya Nair (VP Fraud Ops)' },
  { bank_key: 'ICICI',    name: 'ICICI Bank',                  cbs_system: 'TCS BaNCS v24.1',    protocol: 'ISO20022_XML', ifsc_prefix: 'ICIC',  nodal_officer: 'Shri R.K. Mehta (SVP Compliance)' },
  { bank_key: 'PNB',      name: 'Punjab National Bank',        cbs_system: 'Finacle v10.4',      protocol: 'REST_JSON',    ifsc_prefix: 'PUNB',  nodal_officer: 'Shri V. Subramaniam (DGM)' },
  { bank_key: 'AXIS',     name: 'Axis Bank',                   cbs_system: 'Flexcube 14.4',      protocol: 'XML_SOAP',     ifsc_prefix: 'UTIB',  nodal_officer: 'Ms. Kavita Reddy (SVP)' },
  { bank_key: 'KOTAK',    name: 'Kotak Mahindra Bank',         cbs_system: 'TCS BaNCS v23.2',    protocol: 'ISO20022_XML', ifsc_prefix: 'KKBK',  nodal_officer: 'Shri D.P. Singh (VP)' },
  { bank_key: 'BOB',      name: 'Bank of Baroda',              cbs_system: 'Finacle v11.0',      protocol: 'REST_JSON',    ifsc_prefix: 'BARB',  nodal_officer: 'Shri M. Krishnamurthy (AGM)' },
  { bank_key: 'UNION',    name: 'Union Bank of India',         cbs_system: 'Finacle v10.6',      protocol: 'REST_JSON',    ifsc_prefix: 'UBIN',  nodal_officer: 'Shri S. Pandey (DGM)' },
  { bank_key: 'CANARA',   name: 'Canara Bank',                 cbs_system: 'Finacle v10.5',      protocol: 'REST_JSON',    ifsc_prefix: 'CNRB',  nodal_officer: 'Shri K. Raghavan (AGM)' },
  { bank_key: 'INDUSIND', name: 'IndusInd Bank',               cbs_system: 'Infosys EdgeVerve',  protocol: 'REST_JSON',    ifsc_prefix: 'INDB',  nodal_officer: 'Ms. S. Bhatia (VP Digital)' },
];

const CATEGORIES = [
  { id: 'L2_MERCHANT',      label: 'Layer 2 Merchant Freeze (Collateral)', riskRange: [5, 22] },
  { id: 'L3_MULE_CHAIN',    label: 'Layer 3 Mule Chain (Multi-Hop)',        riskRange: [35, 65] },
  { id: 'ACCOUNT_TAKEOVER', label: 'Account Takeover Victim',               riskRange: [15, 40] },
  { id: 'UPI_AGGREGATOR',   label: 'UPI Merchant Aggregator Freeze',        riskRange: [8, 25] },
  { id: 'MIXED_LEGIT',      label: 'Mixed Legitimate + Disputed',           riskRange: [20, 50] },
];

const MERCHANTS = [
  { type: 'Kirana Store',       gstRange: [800, 8000],    balRange: [50000, 500000] },
  { type: 'Medical Store',      gstRange: [2000, 25000],  balRange: [100000, 1500000] },
  { type: 'Hardware Shop',      gstRange: [1500, 15000],  balRange: [80000, 800000] },
  { type: 'Garment Shop',       gstRange: [1000, 12000],  balRange: [60000, 600000] },
  { type: 'Electronics Dealer', gstRange: [5000, 50000],  balRange: [200000, 3000000] },
  { type: 'Restaurant / Dhaba', gstRange: [500, 5000],    balRange: [30000, 300000] },
  { type: 'Petrol Pump',        gstRange: [10000, 80000], balRange: [500000, 5000000] },
  { type: 'Milk Dairy',         gstRange: [200, 3000],    balRange: [20000, 200000] },
];

const NAMES = [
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

const CITIES = [
  { city: 'New Delhi',  state: 'Delhi',       gstCode: '07' },
  { city: 'Mumbai',     state: 'Maharashtra', gstCode: '27' },
  { city: 'Bengaluru',  state: 'Karnataka',   gstCode: '29' },
  { city: 'Hyderabad',  state: 'Telangana',   gstCode: '36' },
  { city: 'Chennai',    state: 'Tamil Nadu',  gstCode: '33' },
  { city: 'Kolkata',    state: 'West Bengal', gstCode: '19' },
  { city: 'Pune',       state: 'Maharashtra', gstCode: '27' },
  { city: 'Ahmedabad',  state: 'Gujarat',     gstCode: '24' },
  { city: 'Jaipur',     state: 'Rajasthan',   gstCode: '08' },
  { city: 'Lucknow',    state: 'UP',          gstCode: '09' },
];

const UPI = ['PhonePe', 'GooglePay', 'Paytm', 'BHIM UPI', 'Amazon Pay', 'WhatsApp Pay'];

function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function genGSTIN(code) { const c = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; return `${code}${c[rand(0,25)]}${c[rand(0,25)]}${c[rand(0,25)]}${c[rand(0,25)]}${c[rand(0,25)]}${rand(1000,9999)}${c[rand(0,25)]}1Z${rand(1,9)}`; }

function generateXAI(category, risk, gstin, amt) {
  return JSON.stringify([
    { id: 'xai-gstin',    label: 'GSTIN Active & Verified on Govt Portal',   status: risk < 30 ? 'PASS' : 'REVIEW', detail: `${gstin} matched in GSTN DB`, weight: 25 },
    { id: 'xai-jwt',      label: 'Cryptographic Invoice QR JWT Validated',   status: risk < 40 ? 'PASS' : 'FAIL',   detail: 'NIC Public Key ES256 match', weight: 25 },
    { id: 'xai-txn',      label: 'Transaction Amount Precise Match',         status: 'PASS',                         detail: `Invoice ₹${amt} matches trail`, weight: 15 },
    { id: 'xai-device',   label: 'No Prior Fraud History on Device',         status: risk < 50 ? 'PASS' : 'FAIL',   detail: 'I4C national database clear', weight: 15 },
    { id: 'xai-location', label: 'IP/Location Matches Historical Profile',   status: risk < 35 ? 'PASS' : 'REVIEW', detail: 'Within 15km of registered addr', weight: 10 },
    { id: 'xai-velocity', label: 'Transaction Velocity Normal',              status: risk < 45 ? 'PASS' : 'FAIL',   detail: 'Within 2σ of 90-day mean', weight: 10 },
  ]);
}

async function seed() {
  const db = await getDb();

  // Check if already seeded
  const existing = db.exec("SELECT COUNT(*) as cnt FROM banks");
  if (existing.length > 0 && existing[0].values[0][0] > 0) {
    console.log('Database already seeded. Skipping.');
    return;
  }

  // Insert banks
  const insertBank = db.prepare("INSERT INTO banks (bank_key, name, cbs_system, protocol, ifsc_prefix, nodal_officer) VALUES (?, ?, ?, ?, ?, ?)");
  for (const b of BANKS) {
    insertBank.run([b.bank_key, b.name, b.cbs_system, b.protocol, b.ifsc_prefix, b.nodal_officer]);
  }
  insertBank.free();

  // Insert 50 disputes
  const insertDispute = db.prepare(`INSERT INTO disputes (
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
  ) VALUES (${Array(41).fill('?').join(',')})`);

  for (let i = 0; i < 50; i++) {
    const cat = pick(CATEGORIES);
    const bank = BANKS[i % BANKS.length];
    const merchant = pick(MERCHANTS);
    const name = NAMES[i % NAMES.length];
    const city = pick(CITIES);
    const gstin = genGSTIN(city.gstCode);
    const accNo = `${rand(10000,99999)}${rand(100000,999999)}${rand(10,99)}`;
    const ifsc = `${bank.ifsc_prefix}0${String(rand(1000,9999))}`;
    const totalFrozen = rand(merchant.balRange[0], merchant.balRange[1]);
    const disputed = rand(merchant.gstRange[0], merchant.gstRange[1]);
    const risk = rand(cat.riskRange[0], cat.riskRange[1]);
    const confidence = risk < 25 ? rand(940,999)/10 : risk < 45 ? rand(750,939)/10 : rand(400,749)/10;

    let recAction = 'PARTIAL_LIEN', lienAmt = disputed, unfreezeAmt = totalFrozen - disputed;
    if (risk >= 60) { recAction = 'FULL_LIEN'; lienAmt = totalFrozen; unfreezeAmt = 0; }
    else if (cat.id === 'L3_MULE_CHAIN' && risk >= 40) { recAction = 'PARTIAL_LIEN_ENHANCED'; lienAmt = Math.min(disputed*2, totalFrozen); unfreezeAmt = Math.max(totalFrozen - disputed*2, 0); }

    const xai = generateXAI(cat.id, risk, gstin, disputed);
    const xaiParsed = JSON.parse(xai);
    const xaiPassRate = Math.round((xaiParsed.filter(x => x.status === 'PASS').length / xaiParsed.length) * 100);
    const status = risk < 25 ? 'APPROVED' : risk < 45 ? 'FORENSICS_DONE' : 'UNDER_REVIEW';

    const freezeDate = new Date(2026, rand(0,6), rand(1,28)).toISOString().split('T')[0];
    const disputeDate = new Date(new Date(freezeDate).getTime() + rand(1,15)*86400000).toISOString().split('T')[0];

    const evidence = JSON.stringify({ invoiceNo: `GST-2026-INV-${rand(100,999)}`, gstin, invoiceAmount: disputed, liveSelfieLivenessScore: risk < 30 ? rand(950,999)/10 : rand(700,949)/10 });
    const forensics = JSON.stringify({ jwtSignatureMatched: risk < 40, jwtIssuer: 'NIC Govt GST Portal ES256', exifAnalysis: risk < 35 ? 'Pass' : 'Review', fontConsistencyScore: risk < 30 ? rand(980,999)/10 : rand(850,979)/10, tamperingDetected: risk >= 55 });

    insertDispute.run([
      `DISP-2026-${String(i+1001).padStart(4,'0')}`, `I4C-2026-${rand(100000,999999)}`,
      `${name} (${merchant.type})`, cat.id, cat.label, merchant.type, city.city, city.state,
      bank.bank_key, ifsc, accNo, `${bank.name} - ****${accNo.slice(-4)}`,
      totalFrozen, disputed, unfreezeAmt, lienAmt,
      `UPI/${rand(3e9,9e9)}/REF-2026`, pick(UPI), freezeDate, disputeDate, gstin,
      risk, confidence, xaiPassRate,
      recAction, lienAmt, unfreezeAmt,
      `Disputed proceeds ₹${disputed.toLocaleString('en-IN')}. Remaining ₹${unfreezeAmt.toLocaleString('en-IN')} unencumbered.`,
      'Section 106 & 107 of BNSS 2023', rand(78,99),
      status, risk < 50 ? 1 : 0, pick(['Aadhaar eKYC + Mobile OTP', 'DigiLocker KYC + Video Selfie', 'PAN + Aadhaar OTP']),
      evidence, forensics, xai,
      risk < 45 ? 1 : 0, `Chief Metropolitan Magistrate Court, ${city.city}`, `Inspr. ${pick(NAMES).split(' ')[0]} Singh`,
      360, risk < 25 ? rand(12,48) : risk < 45 ? rand(48,120) : rand(120,300)
    ]);
  }
  insertDispute.free();

  // Insert initial security events
  const insertSec = db.prepare("INSERT INTO security_events (event_type, description, status) VALUES (?, ?, ?)");
  insertSec.run(['RAM_PURGE', 'System startup: ephemeral RAM buffer initialized with zero-fill', 'PURGED']);
  insertSec.run(['HSM_KEY_ROTATION', 'AES-256-GCM master key rotated on system boot', 'COMPLETED']);
  insertSec.run(['DPDP_COMPLIANCE', 'Digital Personal Data Protection Act audit check passed', 'VERIFIED']);
  insertSec.free();

  saveDb();
  console.log(`✓ Seeded ${BANKS.length} banks, 50 disputes, 3 security events.`);
}

module.exports = { seed };
