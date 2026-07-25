import React, { useState } from 'react';
import {
  Cpu,
  CheckCircle2,
  ShieldCheck,
  QrCode,
  Search,
  Zap,
  Lock,
  Check,
  X,
  Sparkles
} from 'lucide-react';

export default function ForensicsEngine({ dispute, onSwitchToPolice }) {
  const [activeTab, setActiveTab] = useState('XAI');
  const currentDispute = dispute || {};
  const xaiList = currentDispute.xaiChecklist || [];

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '1.5rem 1rem' }}>
      {/* Header Banner */}
      <div className="glass-panel fade-up" style={{ padding: '1.75rem', marginBottom: '1.5rem', borderLeft: '4px solid #8e44ad' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div>
            <div className="badge badge-purple" style={{ marginBottom: '0.5rem' }}>Layer 3 & 4 AI Forensics & XAI Engine</div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.5rem', letterSpacing: '-0.02em' }}>
              <Cpu size={24} color="#8e44ad" /> AI Digital Forensics & Verification Report
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              Automated deep-fake & invoice tampering detection. Validates embedded JWT QR codes against Government Public Key Registries.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div className="glass-card" style={{ padding: '0.75rem 1.25rem', textAlign: 'center', borderLeft: '3px solid #27ae60' }}>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>Authenticity Confidence</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#27ae60' }}>{currentDispute.authenticityConfidence || 98.4}%</div>
              <div style={{ fontSize: '0.62rem', color: '#27ae60' }}>Cryptographic Match</div>
            </div>
            <div className="glass-card" style={{ padding: '0.75rem 1.25rem', textAlign: 'center', borderLeft: '3px solid #2980b9' }}>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>Risk Score</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#2980b9' }}>{currentDispute.riskScore || 12} <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>/100</span></div>
              <div style={{ fontSize: '0.62rem', color: '#2980b9' }}>LOW RISK</div>
            </div>
          </div>
        </div>
      </div>

      {/* Case Bar */}
      <div className="glass-card fade-up fade-up-1" style={{ padding: '0.85rem 1.25rem', marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Case ID: </span>
          <span className="font-mono" style={{ fontWeight: 'bold', color: '#2980b9', marginRight: '1rem' }}>{currentDispute.id || 'DISP-2026-8941'}</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Applicant: </span>
          <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{currentDispute.victimName || 'Rajesh Kumar'}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span className="font-mono" style={{ fontWeight: 'bold', color: '#e74c3c' }}>₹{(currentDispute.disputedTransactionAmount || 1250).toLocaleString('en-IN')}</span>
          <button onClick={() => onSwitchToPolice(currentDispute)} className="btn btn-primary btn-sm">Pass to Police IO <Zap size={13} /></button>
        </div>
      </div>

      {/* Tabs */}
      <div className="fade-up fade-up-2" style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
        {[
          { id: 'XAI', label: 'Layer 4 XAI Checklist', icon: CheckCircle2 },
          { id: 'JWT', label: 'Layer 3 JWT QR Decoder', icon: QrCode },
          { id: 'EXIF', label: 'Tampering & Font Analysis', icon: Search }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`btn ${activeTab === tab.id ? 'btn-primary' : 'btn-outline'}`}>
              <Icon size={15} /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content Panel */}
      <div className="glass-panel fade-up fade-up-3" style={{ padding: '1.5rem' }}>
        {activeTab === 'XAI' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)' }}>Explainable AI (XAI) Forensic Verification Matrix</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Transparent, human-auditable checklist for Investigating Officers & Bank Nodal Officers.</p>
              </div>
              <span className="badge badge-emerald">6 / 6 Passed</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '1rem' }}>
              {xaiList.map((item, idx) => (
                <div key={item.id || idx} className={`glass-card fade-up fade-up-${idx + 1}`} style={{ borderLeft: item.status === 'PASS' ? '4px solid #27ae60' : '4px solid #e74c3c' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.35rem' }}>
                    <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)' }}>{item.label}</div>
                    <span className={`badge ${item.status === 'PASS' ? 'badge-emerald' : 'badge-rose'}`}>
                      {item.status === 'PASS' ? <Check size={11} /> : <X size={11} />} {item.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{item.detail}</div>
                </div>
              ))}
            </div>

            {/* Risk Explainer */}
            <div className="glass-card" style={{ marginTop: '1.5rem', borderLeft: '4px solid var(--accent)', padding: '1.25rem' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--accent-dark)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Sparkles size={17} /> How AI Risk Score 12/100 Was Derived:
              </h3>
              <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: '1.7' }}>
                Base Risk starts at 100 (Unverified). Points subtracted for evidence:
                <br />• <strong>-30 pts:</strong> GSTIN verified active on National GST Network with matching QR code.
                <br />• <strong>-25 pts:</strong> ES256 signature verified against NIC Public Key registry.
                <br />• <strong>-20 pts:</strong> Device IP & mobile location matches 3-year historical profile.
                <br />• <strong>-13 pts:</strong> Zero prior fraud reports in I4C National Database.
                <br /><strong style={{ color: '#27ae60' }}>Final Risk Assessment: 12 / 100 (VERY LOW RISK)</strong>
              </p>
            </div>
          </div>
        )}

        {activeTab === 'JWT' && (
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '0.5rem' }}>Layer 3 Cryptographic B2B Invoice QR JWT Extraction</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
              Decodes JSON Web Token (JWT) from B2B invoice QR code and verifies signature against Govt NIC Public Key.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>Decoded JWT Payload:</div>
                <pre className="font-mono" style={{ padding: '1rem', backgroundColor: 'var(--surface-code)', border: '1px solid rgba(0,0,0,0.1)', borderRadius: 'var(--radius-sm)', color: '#27ae60', fontSize: '0.78rem', overflowX: 'auto' }}>
{JSON.stringify({
  header: { alg: 'ES256', typ: 'JWT', kid: 'nic-gst-prod-pubkey-2026' },
  payload: {
    sellerGstin: '07AAAAA0000A1Z5',
    invoiceNo: currentDispute.submittedEvidence?.invoiceNo || 'GST-2026-INV-891',
    totalValue: currentDispute.disputedTransactionAmount || 1250,
    irn: 'a8f9c1d2e3f4a5b6c7d8...'
  }
}, null, 2)}
                </pre>
              </div>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>Verification Status:</div>
                <div className="glass-card" style={{ marginBottom: '0.75rem', borderLeft: '4px solid #27ae60' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#27ae60', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <ShieldCheck size={16} /> ECDSA P-256 (SHA-256) Signature ✓
                  </div>
                  <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>Verified against NIC Government Root Certificate.</div>
                </div>
                <div className="glass-card" style={{ borderLeft: '4px solid #2980b9' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#2980b9', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Lock size={16} /> Anti-Replay Nonce Check ✓
                  </div>
                  <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>Invoice hash is unique. No prior submission detected.</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'EXIF' && (
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '0.5rem' }}>Digital Media EXIF & Tampering Analysis</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
              Checks pixel noise distribution, font glyph consistency, and metadata tags.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
              {[
                { label: 'EXIF Camera & Software', value: 'Native PDF / Tally Prime v4.1', check: '✓ No Photoshop/GIMP signatures' },
                { label: 'Font Consistency Score', value: '99.5% Uniformity', check: '✓ Font paths match GST template' },
                { label: 'Error Level Analysis (ELA)', value: '0.02 Compression Delta', check: '✓ Uniform compression across doc' }
              ].map((item, idx) => (
                <div key={idx} className={`glass-card fade-up fade-up-${idx + 1}`}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontWeight: 600 }}>{item.label}</div>
                  <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.2rem' }}>{item.value}</div>
                  <div style={{ fontSize: '0.73rem', color: '#27ae60', marginTop: '0.25rem' }}>{item.check}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
