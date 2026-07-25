import React, { useState } from 'react';
import {
  UserCheck,
  Smartphone,
  FileCheck,
  UploadCloud,
  CheckCircle,
  Clock,
  ArrowRight,
  QrCode,
  Sparkles
} from 'lucide-react';
import { FRAUD_CATEGORIES } from '../data/mockData';

export default function CitizenPortal({ disputes, onAddNewDispute, onViewForensics }) {
  const [selectedCategory, setSelectedCategory] = useState('L2_MERCHANT');
  const [victimName, setVictimName] = useState('Rajesh Kumar (Gupta General Store)');
  const [bankAccount, setBankAccount] = useState('State Bank of India - ****4812');
  const [frozenAmt, setFrozenAmt] = useState(150000);
  const [disputedAmt, setDisputedAmt] = useState(1250);
  const [ackNo, setAckNo] = useState('I4C-2026-908124');
  const [uploading, setUploading] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const activeCategoryObj = FRAUD_CATEGORIES.find(c => c.id === selectedCategory);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setUploading(true);
    setTimeout(() => {
      setUploading(false);
      setSubmittedSuccess(true);

      const newDisp = {
        id: `DISP-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        acknowledgementNo: ackNo || `I4C-2026-${Math.floor(100000 + Math.random() * 900000)}`,
        victimName,
        category: selectedCategory,
        categoryLabel: activeCategoryObj.name,
        frozenAccount: bankAccount,
        accountHolderName: victimName.split('(')[0].trim(),
        totalFrozenAmount: Number(frozenAmt),
        disputedTransactionAmount: Number(disputedAmt),
        disputedTxnId: `UPI/${Math.floor(3e9 + Math.random() * 9e9)}/REF-2026`,
        disputedDate: new Date().toLocaleString(),
        status: 'FORENSICS_DONE',
        riskScore: selectedCategory === 'ACCOUNT_TAKEOVER' ? 45 : 12,
        authenticityConfidence: 98.4,
        slaDeadlineHours: 360,
        identityVerified: true,
        authMethod: 'Aadhaar eKYC + Mobile OTP',
        deviceFingerprint: 'Authenticated Device (Pixel 7 Pro)',
        submittedEvidence: { invoiceNo: 'GST-2026-INV-891', gstin: '07AAAAA0000A1Z5', invoiceAmount: Number(disputedAmt), liveSelfieLivenessScore: 99.4 },
        forensicsResult: { jwtSignatureMatched: true, jwtIssuer: 'NIC Govt GST Portal Public Key (ES256)', exifAnalysis: 'Pass', fontConsistencyScore: 99.5, qrCodeDecodedPayload: 'Verified', tamperingDetected: false },
        xaiChecklist: [
          { id: 'c1', label: 'GSTIN Active & Verified on Govt Portal', status: 'PASS', detail: '07AAAAA0000A1Z5 matched in GSTN Database' },
          { id: 'c2', label: 'Cryptographic Invoice QR JWT Validated', status: 'PASS', detail: 'Signed by NIC Public Key - ES256 Signature Match' },
          { id: 'c3', label: 'Transaction Amount Precise Match', status: 'PASS', detail: `Invoice ₹${disputedAmt} matches frozen bank trail flow` },
          { id: 'c4', label: 'No Prior Fraud History on Device', status: 'PASS', detail: 'Clean score across I4C national database' }
        ],
        recommendation: {
          action: 'PARTIAL_LIEN',
          recommendedLienAmount: Number(disputedAmt),
          recommendedUnfreezeAmount: Number(frozenAmt) - Number(disputedAmt),
          rationale: `Disputed proceeds limited to ₹${disputedAmt}. Remaining ₹${(Number(frozenAmt) - Number(disputedAmt)).toLocaleString('en-IN')} is unencumbered.`,
          bnssSection: 'Section 106 & 107 of BNSS 2023'
        },
        legalDrafting: { courtAppGenerated: true, magistrateCourt: 'Chief Metropolitan Magistrate Court, New Delhi', investigatingOfficer: 'Inspr. Vikramaditya Singh', sectionRef: 'BNSS 106(3)' },
        bankDetails: {
          cbsSystem: bankAccount.includes('SBI') ? 'Finacle v11.2' : 'Flexcube 14.4',
          bankName: bankAccount.split('-')[0].trim(),
          nodalOfficerName: 'Nodal Officer (Cyber Ops)',
          apiPayloadFormat: 'ISO20022 REST Payload',
          executionStatus: 'PENDING_EXECUTION'
        }
      };
      onAddNewDispute(newDisp);
    }, 1500);
  };

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '1.5rem 1rem' }}>
      {/* Hero Banner */}
      <div className="glass-panel fade-up" style={{
        padding: '2rem',
        marginBottom: '2rem',
        borderLeft: '4px solid var(--accent)'
      }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div>
            <div className="badge badge-accent" style={{ marginBottom: '0.5rem' }}>Layer 1 & 2 Microservice Engine</div>
            <h1 className="text-gradient-hero" style={{ fontSize: '1.6rem', fontWeight: 900, marginBottom: '0.4rem', letterSpacing: '-0.03em' }}>
              Citizen & Merchant Account Unfreeze Dispute Portal
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '800px' }}>
              File a smart, legally-defensible dispute against collateral bank account freezes under MHA I4C Standard Operating Procedures.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.8rem' }}>
            <div className="glass-card" style={{ padding: '0.75rem 1.25rem', textAlign: 'center' }}>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>Avg Resolution</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#27ae60' }}>24-48 Hours</div>
              <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>vs 90 days manual</div>
            </div>
            <div className="glass-card" style={{ padding: '0.75rem 1.25rem', textAlign: 'center' }}>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>Legal SOP</div>
              <div className="text-gradient" style={{ fontSize: '1.15rem', fontWeight: 800 }}>BNSS Sec 106</div>
              <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>Partial Lien Supported</div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem' }}>

        {/* Left Column: Filing Form */}
        <div className="glass-panel fade-up fade-up-1" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <UserCheck size={20} color="var(--accent-dark)" />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>Submit New Account Dispute</h2>
          </div>

          {/* Layer 1 Auth Box */}
          <div className="glass-card" style={{ marginBottom: '1.25rem', borderLeft: '3px solid #27ae60' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#27ae60', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Smartphone size={14} /> Layer 1: Identity Verified
              </span>
              <span className="badge badge-emerald">Aadhaar eKYC Verified</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Linked Mobile OTP + DigiLocker Aadhaar matched. Device fingerprint matched historical profile.
            </div>
          </div>

          <form onSubmit={handleFormSubmit}>
            {/* Category Selection */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                Select Dispute Type (Layer 2 Dynamic Evidence Engine):
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {FRAUD_CATEGORIES.map(cat => (
                  <div
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    style={{
                      padding: '0.75rem',
                      borderRadius: 'var(--radius-md)',
                      border: selectedCategory === cat.id ? '1px solid var(--accent)' : '1px solid rgba(0,0,0,0.06)',
                      backgroundColor: selectedCategory === cat.id ? 'rgba(193, 154, 107, 0.08)' : 'rgba(255,255,255,0.4)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      boxShadow: selectedCategory === cat.id ? '0 2px 12px rgba(193, 154, 107, 0.15)' : 'none'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 700, color: selectedCategory === cat.id ? 'var(--accent-dark)' : 'var(--text-primary)' }}>
                        {cat.name}
                      </span>
                      {selectedCategory === cat.id && <CheckCircle size={16} color="var(--accent)" />}
                    </div>
                    <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>{cat.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Inputs */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.73rem', color: 'var(--text-muted)', marginBottom: '0.25rem', fontWeight: 600 }}>Account Holder / Business</label>
                <input className="neo-input" value={victimName} onChange={e => setVictimName(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.73rem', color: 'var(--text-muted)', marginBottom: '0.25rem', fontWeight: 600 }}>I4C Complaint Ack No.</label>
                <input className="neo-input neo-input-mono" value={ackNo} onChange={e => setAckNo(e.target.value)} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.73rem', color: 'var(--text-muted)', marginBottom: '0.25rem', fontWeight: 600 }}>Total Frozen Balance (₹)</label>
                <input type="number" className="neo-input" value={frozenAmt} onChange={e => setFrozenAmt(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.73rem', color: 'var(--text-muted)', marginBottom: '0.25rem', fontWeight: 600 }}>Disputed Transaction Flow (₹)</label>
                <input type="number" className="neo-input" value={disputedAmt} onChange={e => setDisputedAmt(e.target.value)} style={{ borderColor: 'var(--accent)', fontWeight: 'bold', color: 'var(--accent-dark)' }} />
              </div>
            </div>

            {/* Required Evidence */}
            <div className="glass-card" style={{ marginBottom: '1.25rem', borderLeft: '3px solid var(--accent)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-dark)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <FileCheck size={14} /> Layer 2 Policy Engine Required Evidence:
              </div>
              <ul style={{ paddingLeft: '1.2rem', fontSize: '0.73rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                {activeCategoryObj?.requiredDocs.map((doc, idx) => (
                  <li key={idx} style={{ color: idx === 0 ? '#27ae60' : 'inherit' }}>
                    {doc} {idx === 0 && <span style={{ fontSize: '0.62rem', color: '#27ae60' }}>(Loaded via Sample QR)</span>}
                  </li>
                ))}
              </ul>
            </div>

            {/* Submit */}
            <button type="submit" className="btn btn-primary" disabled={uploading} style={{ width: '100%', padding: '0.8rem', fontSize: '0.9rem' }}>
              {uploading ? (
                <><Sparkles className="animate-pulse-glow" size={18} /> Processing AI Forensics...</>
              ) : (
                <><UploadCloud size={18} /> Submit Dispute & Run AI Forensics <ArrowRight size={15} /></>
              )}
            </button>

            {submittedSuccess && (
              <div style={{ marginTop: '0.75rem', padding: '0.65rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'rgba(46, 204, 113, 0.1)', border: '1px solid rgba(46, 204, 113, 0.25)', color: '#27ae60', fontSize: '0.8rem', textAlign: 'center', fontWeight: 600 }}>
                ✓ Dispute Submitted Successfully! Case routed to Forensic Engine & Police Queue.
              </div>
            )}
          </form>
        </div>

        {/* Right Column: Dispute History */}
        <div className="fade-up fade-up-2">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}>
              <Clock size={18} color="var(--accent)" /> Active Dispute Cases ({disputes.length})
            </h2>
            <span className="badge badge-emerald">Real-time Sync</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {disputes.map((disp, idx) => {
              const unfreezeBal = disp.totalFrozenAmount - disp.disputedTransactionAmount;
              return (
                <div key={disp.id} className={`glass-panel fade-up fade-up-${idx + 2}`} style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <div>
                      <span className="badge badge-blue" style={{ fontFamily: 'var(--font-mono)', marginBottom: '0.35rem' }}>{disp.id}</span>
                      <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)' }}>{disp.victimName}</h3>
                      <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                        {disp.frozenAccount} | Ack: <span className="font-mono" style={{ color: '#2980b9' }}>{disp.acknowledgementNo}</span>
                      </div>
                    </div>
                    <span className={`badge ${disp.status === 'UNFROZEN' ? 'badge-emerald' : disp.status === 'BANK_PENDING' ? 'badge-purple' : 'badge-amber'}`}>
                      {disp.status === 'UNFROZEN' ? '✓ Unfrozen' : disp.status === 'BANK_PENDING' ? 'Bank Executing' : 'Police IO Review'}
                    </span>
                  </div>

                  {/* Financial Breakdown */}
                  <div style={{
                    display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem', marginBottom: '1rem',
                    backgroundColor: 'rgba(255,255,255,0.5)', padding: '0.75rem', borderRadius: 'var(--radius-sm)',
                    border: '1px solid rgba(0,0,0,0.04)',
                    boxShadow: 'var(--shadow-inset)'
                  }}>
                    <div>
                      <div style={{ fontSize: '0.62rem', color: 'var(--text-dim)', fontWeight: 600 }}>Total Balance</div>
                      <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)' }}>₹{disp.totalFrozenAmount.toLocaleString('en-IN')}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.62rem', color: '#c0392b', fontWeight: 600 }}>Disputed Flow</div>
                      <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#e74c3c' }}>₹{disp.disputedTransactionAmount.toLocaleString('en-IN')}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.62rem', color: '#27ae60', fontWeight: 600 }}>Eligible Unfreeze</div>
                      <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#27ae60' }}>₹{unfreezeBal.toLocaleString('en-IN')}</div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div style={{ marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                      <span>1. Uploaded</span>
                      <span style={{ color: '#2980b9', fontWeight: 700 }}>2. AI Forensics (98%)</span>
                      <span style={{ color: disp.status !== 'FORENSICS_DONE' ? 'var(--accent-dark)' : 'var(--text-muted)' }}>3. IO Review</span>
                      <span style={{ color: disp.status === 'UNFROZEN' ? '#27ae60' : 'var(--text-muted)' }}>4. Unfrozen</span>
                    </div>
                    <div style={{ height: '6px', backgroundColor: 'rgba(0,0,0,0.06)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: disp.status === 'UNFROZEN' ? '100%' : disp.status === 'BANK_PENDING' ? '80%' : '55%',
                        background: 'linear-gradient(90deg, var(--accent), #27ae60)',
                        borderRadius: '3px',
                        transition: 'width 0.5s ease'
                      }} />
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <button onClick={() => onViewForensics(disp)} className="btn btn-outline btn-sm">
                      <QrCode size={14} /> View AI Forensics & XAI
                    </button>
                    <span className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>
                      Risk: <span style={{ color: disp.riskScore < 20 ? '#27ae60' : 'var(--accent-dark)', fontWeight: 800 }}>{disp.riskScore}/100</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
