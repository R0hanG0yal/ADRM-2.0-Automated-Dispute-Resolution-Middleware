import React, { useState } from 'react';
import {
  ShieldCheck,
  Clock,
  FileText,
  CheckCircle2,
  XCircle,
  Scale,
  Send,
  Download,
  Sparkles
} from 'lucide-react';

export default function PoliceDashboard({ disputes, onApproveToBank, onRejectDispute }) {
  const [selectedDisputeId, setSelectedDisputeId] = useState(disputes[0]?.id || null);
  const [showCourtDocModal, setShowCourtDocModal] = useState(false);
  const selectedDispute = disputes.find(d => d.id === selectedDisputeId) || disputes[0];

  if (!selectedDispute) return <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>No pending disputes.</div>;

  const rec = selectedDispute.recommendation || { action: 'PARTIAL_LIEN', recommendedLienAmount: selectedDispute.disputedTransactionAmount, recommendedUnfreezeAmount: selectedDispute.totalFrozenAmount - selectedDispute.disputedTransactionAmount, rationale: 'Partial lien recommended.', bnssSection: 'BNSS Section 106' };

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '1.5rem 1rem' }}>
      {/* Banner */}
      <div className="glass-panel fade-up" style={{ padding: '1.75rem', marginBottom: '1.5rem', borderLeft: '4px solid #27ae60' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div>
            <div className="badge badge-emerald" style={{ marginBottom: '0.5rem' }}>Layer 5, 7 & 8 Microservices Engine</div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.5rem', letterSpacing: '-0.02em' }}>
              <ShieldCheck size={24} color="#27ae60" /> State Cyber Cell / Police IO Triage Dashboard
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>AI-assisted triage queue for Investigating Officers. Review evidence, approve partial liens under BNSS 106/107, and draft magistrate applications.</p>
          </div>
          <div style={{ display: 'flex', gap: '0.8rem' }}>
            <div className="glass-card" style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>Pending Queue</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--accent-dark)' }}>{disputes.filter(d => d.status !== 'UNFROZEN').length} Cases</div>
            </div>
            <div className="glass-card" style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>I4C National SLA</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 900, color: '#2980b9' }}>15 Days Max</div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '1.5rem' }}>
        {/* Queue */}
        <div className="glass-panel fade-up fade-up-1" style={{ padding: '1rem' }}>
          <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Clock size={15} color="var(--accent)" /> Pending Triage Queue
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {disputes.map(disp => {
              const isSelected = disp.id === selectedDispute.id;
              return (
                <div key={disp.id} onClick={() => setSelectedDisputeId(disp.id)} style={{
                  padding: '0.85rem', borderRadius: 'var(--radius-md)',
                  border: isSelected ? '1px solid var(--accent)' : '1px solid rgba(0,0,0,0.04)',
                  backgroundColor: isSelected ? 'rgba(193, 154, 107, 0.08)' : 'rgba(255, 255, 255, 0.35)',
                  cursor: 'pointer', transition: 'all 0.2s ease',
                  boxShadow: isSelected ? '0 2px 12px rgba(193, 154, 107, 0.15)' : 'none'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                    <span className="font-mono" style={{ fontSize: '0.78rem', color: isSelected ? 'var(--accent-dark)' : 'var(--text-primary)', fontWeight: 'bold' }}>{disp.id}</span>
                    <span className={`badge ${disp.status === 'UNFROZEN' ? 'badge-emerald' : 'badge-amber'}`} style={{ fontSize: '0.62rem' }}>
                      {disp.status === 'UNFROZEN' ? '✓ Done' : `${disp.slaDeadlineHours}h SLA`}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>{disp.victimName}</div>
                  <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                    Disputed: <span style={{ color: '#e74c3c' }}>₹{disp.disputedTransactionAmount.toLocaleString('en-IN')}</span> / ₹{disp.totalFrozenAmount.toLocaleString('en-IN')}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Detail Panel */}
        <div className="glass-panel fade-up fade-up-2" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '1rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                <span className="badge badge-blue font-mono">{selectedDispute.id}</span>
                <span className="badge badge-purple">{selectedDispute.categoryLabel}</span>
              </div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--text-primary)' }}>{selectedDispute.victimName}</h2>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Bank: {selectedDispute.frozenAccount} | Ack: <span className="font-mono" style={{ color: '#2980b9' }}>{selectedDispute.acknowledgementNo}</span>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>I4C SLA Deadline</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--accent-dark)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <Clock size={15} /> {selectedDispute.slaDeadlineHours} Hours Left
              </div>
            </div>
          </div>

          {/* Recommendation Card */}
          <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '1.5rem', borderLeft: '4px solid var(--accent)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--accent-dark)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Sparkles size={17} /> Layer 5 Decision Support Recommendation
              </div>
              <span className="badge badge-emerald">Partial Lien</span>
            </div>
            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem',
              backgroundColor: 'rgba(255,255,255,0.5)', padding: '1rem', borderRadius: 'var(--radius-sm)',
              boxShadow: 'var(--shadow-inset)'
            }}>
              <div>
                <div style={{ fontSize: '0.68rem', color: '#c0392b', fontWeight: 600 }}>Recommended Lien (Crime Proceeds)</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#e74c3c' }}>₹{rec.recommendedLienAmount.toLocaleString('en-IN')}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.68rem', color: '#27ae60', fontWeight: 600 }}>Recommended Unfreeze (Legitimate)</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#27ae60' }}>₹{rec.recommendedUnfreezeAmount.toLocaleString('en-IN')}</div>
              </div>
            </div>
            <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: '0.5rem' }}>
              <strong>Legal Rationale: </strong>{rec.rationale}
            </div>
            <div className="font-mono" style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>Ref: {rec.bnssSection}</div>
          </div>

          {/* XAI Summary */}
          <div style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.6rem' }}>Verified XAI Evidence (Layer 4):</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: '0.5rem' }}>
              {selectedDispute.xaiChecklist?.map(chk => (
                <div key={chk.id} style={{
                  fontSize: '0.78rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem',
                  backgroundColor: 'rgba(255,255,255,0.4)', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)'
                }}>
                  <CheckCircle2 size={14} color="#27ae60" /> {chk.label}
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: '1.25rem' }}>
            <button onClick={() => setShowCourtDocModal(true)} className="btn btn-outline">
              <FileText size={15} /> Preview BNSS Court Application
            </button>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button onClick={() => onRejectDispute(selectedDispute.id)} className="btn btn-outline" style={{ color: '#e74c3c', borderColor: 'rgba(231, 76, 60, 0.3)' }}>
                <XCircle size={15} /> Reject (Mule Confirmed)
              </button>
              <button onClick={() => onApproveToBank(selectedDispute.id)} className="btn btn-emerald" disabled={selectedDispute.status === 'UNFROZEN'}>
                {selectedDispute.status === 'UNFROZEN' ? '✓ Already Approved & Unfrozen' : <><Send size={15} /> Approve & Forward to Bank</>}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Court Doc Modal */}
      {showCourtDocModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(12px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto', padding: '2rem', background: 'rgba(255,255,255,0.92)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Scale size={24} color="var(--accent-dark)" />
                <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Layer 7 BNSS Section 106 Magistrate Application Draft</h2>
              </div>
              <button onClick={() => setShowCourtDocModal(false)} className="btn btn-outline btn-sm">Close ✕</button>
            </div>
            <div className="font-mono" style={{ backgroundColor: 'var(--surface-code)', padding: '1.5rem', borderRadius: 'var(--radius-sm)', fontSize: '0.78rem', color: '#e2e8f0', lineHeight: '1.8' }}>
              <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '0.92rem', marginBottom: '1rem' }}>
                IN THE COURT OF THE CHIEF METROPOLITAN MAGISTRATE, NEW DELHI
              </div>
              <div>IN THE MATTER OF: CRIME BRANCH CYBER CELL INVESTIGATION</div>
              <div>ACK REF NO: {selectedDispute.acknowledgementNo}</div>
              <div>DISPUTE ID: {selectedDispute.id}</div>
              <br />
              <div style={{ fontWeight: 'bold' }}>APPLICATION UNDER SECTION 106 & 107 OF BHARATIYA NAGARIK SURAKSHA SANHITA (BNSS, 2023) FOR RELEASE OF UNENCUMBERED ACCOUNT FUNDS SUBJECT TO PARTIAL LIEN</div>
              <br />
              <div>MOST RESPECTFULLY SHOWETH:</div>
              <ol style={{ paddingLeft: '1.2rem' }}>
                <li>That the applicant <strong>{selectedDispute.victimName}</strong> holding <strong>{selectedDispute.frozenAccount}</strong> was subjected to total account freeze pursuant to I4C Flag #{selectedDispute.acknowledgementNo}.</li>
                <li>That ADRM 2.0 AI Forensics verified B2B GST Invoice #{selectedDispute.submittedEvidence?.invoiceNo || 'INV-891'} with ECDSA ES256 cryptographic signature match against NIC Government keys.</li>
                <li>That of total frozen balance <strong>₹{selectedDispute.totalFrozenAmount.toLocaleString('en-IN')}</strong>, disputed proceeds are strictly <strong>₹{selectedDispute.disputedTransactionAmount.toLocaleString('en-IN')}</strong>.</li>
                <li>That remaining balance <strong>₹{(selectedDispute.totalFrozenAmount - selectedDispute.disputedTransactionAmount).toLocaleString('en-IN')}</strong> is unencumbered and lawful per MHA/I4C SOP.</li>
              </ol>
              <br />
              <div>PRAYER:</div>
              <div>Direct Nodal Officer <strong>{selectedDispute.bankDetails?.bankName}</strong> to place Partial Lien of ₹{selectedDispute.disputedTransactionAmount.toLocaleString('en-IN')} and unfreeze remaining balance immediately.</div>
              <br />
              <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between' }}>
                <div>Date: {new Date().toLocaleDateString()}</div>
                <div>Investigating Officer (Cyber Cell)<br />Signed via HSM Token</div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
              <button className="btn btn-outline" onClick={() => window.print()}><Download size={15} /> Print / Save</button>
              <button className="btn btn-primary" onClick={() => setShowCourtDocModal(false)}>Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
