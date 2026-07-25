import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Code,
  Zap,
  Server,
  Terminal,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function BankDashboard({ disputes, onExecuteUnfreeze }) {
  const [selectedDisputeId, setSelectedDisputeId] = useState(disputes[0]?.id || null);
  const [executing, setExecuting] = useState(false);
  const [executionLog, setExecutionLog] = useState([]);

  const selectedDispute = disputes.find(d => d.id === selectedDisputeId) || disputes[0];
  if (!selectedDispute) return <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>No requests pending.</div>;

  const bankInfo = selectedDispute.bankDetails || { cbsSystem: 'Finacle v11.2', bankName: 'State Bank of India', nodalOfficerName: 'A. K. Sharma', apiPayloadFormat: 'ISO20022 REST JSON', executionStatus: 'PENDING_EXECUTION' };
  const lienAmt = selectedDispute.disputedTransactionAmount;
  const unfreezeAmt = selectedDispute.totalFrozenAmount - lienAmt;

  const generateCbsPayload = () => {
    if (bankInfo.cbsSystem.includes('Flexcube')) {
      return `<?xml version="1.0" encoding="UTF-8"?>\n<FLEXCUBE_LIEN_REQUEST>\n  <HEADER>\n    <BANK_ID>HDFC_IN</BANK_ID>\n    <NODAL_OFFICER>${bankInfo.nodalOfficerName}</NODAL_OFFICER>\n    <TIMESTAMP>${new Date().toISOString()}</TIMESTAMP>\n  </HEADER>\n  <BODY>\n    <ACCOUNT>${selectedDispute.frozenAccount}</ACCOUNT>\n    <ACTION>PARTIAL_LIEN_MODIFY</ACTION>\n    <HOLD_AMOUNT>${lienAmt}</HOLD_AMOUNT>\n    <RELEASE_BALANCE>${unfreezeAmt}</RELEASE_BALANCE>\n    <POLICE_REF>${selectedDispute.id}</POLICE_REF>\n  </BODY>\n</FLEXCUBE_LIEN_REQUEST>`;
    }
    return JSON.stringify({
      cbsHeader: { system: bankInfo.cbsSystem, bankId: 'SBI_IN_4012', channel: 'ADRM_LAYER6', hsmSignature: '0x8f9c1d2e3f4a5b6c...' },
      accountModification: { accountNo: selectedDispute.frozenAccount, lienAction: 'UPDATE_PARTIAL_LIEN', disputedLienINR: lienAmt, unfrozenBalanceINR: unfreezeAmt, policeAckNo: selectedDispute.acknowledgementNo, bnssOrderRef: 'BNSS-106-ORDER-2026' }
    }, null, 2);
  };

  const handleExecuteLien = () => {
    setExecuting(true);
    setExecutionLog([
      `[${new Date().toLocaleTimeString()}] Initializing Layer 6 Bank Middleware Bridge...`,
      `[${new Date().toLocaleTimeString()}] Authenticating with ${bankInfo.bankName} (${bankInfo.cbsSystem})...`,
      `[${new Date().toLocaleTimeString()}] Validating Police Cryptographic Token & BNSS Order...`
    ]);
    setTimeout(() => {
      setExecutionLog(prev => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] Transmitting Partial Lien Payload (Lien: ₹${lienAmt}, Release: ₹${unfreezeAmt})...`,
        `[${new Date().toLocaleTimeString()}] CBS Response: 200 OK — Account Updated Successfully!`
      ]);
      setExecuting(false);
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      onExecuteUnfreeze(selectedDispute.id);
    }, 1800);
  };

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '1.5rem 1rem' }}>
      {/* Banner */}
      <div className="glass-panel fade-up" style={{ padding: '1.75rem', marginBottom: '1.5rem', borderLeft: '4px solid #2980b9' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div>
            <div className="badge badge-blue" style={{ marginBottom: '0.5rem' }}>Layer 6 Bank Integration Adapters (Middleware)</div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.5rem', letterSpacing: '-0.02em' }}>
              <Building2 size={24} color="#2980b9" /> Bank Nodal Officer CBS Execution Portal
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Translates approved police partial lien orders into Core Banking System (Finacle / Flexcube / TCS BaNCS) native API payloads.</p>
          </div>
          <div style={{ display: 'flex', gap: '0.8rem' }}>
            <div className="glass-card" style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>CBS Protocol</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#27ae60' }}>ISO 20022 REST</div>
            </div>
            <div className="glass-card" style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>Execution Time</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#2980b9' }}>&lt; 500 ms</div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '1.5rem' }}>
        {/* Queue */}
        <div className="glass-panel fade-up fade-up-1" style={{ padding: '1rem' }}>
          <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Server size={15} color="var(--accent)" /> Approved Police Lien Requests
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {disputes.map(disp => {
              const isSelected = disp.id === selectedDispute.id;
              const isExec = disp.status === 'UNFROZEN';
              return (
                <div key={disp.id} onClick={() => setSelectedDisputeId(disp.id)} style={{
                  padding: '0.85rem', borderRadius: 'var(--radius-md)',
                  border: isSelected ? '1px solid var(--accent)' : '1px solid rgba(0,0,0,0.04)',
                  backgroundColor: isSelected ? 'rgba(193, 154, 107, 0.08)' : 'rgba(255, 255, 255, 0.35)',
                  cursor: 'pointer', transition: 'all 0.2s ease'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                    <span className="font-mono" style={{ fontSize: '0.78rem', fontWeight: 'bold', color: isSelected ? 'var(--accent-dark)' : 'var(--text-primary)' }}>{disp.id}</span>
                    <span className={`badge ${isExec ? 'badge-emerald' : 'badge-purple'}`} style={{ fontSize: '0.62rem' }}>{isExec ? '✓ Executed' : 'Ready'}</span>
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>{disp.victimName}</div>
                  <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>Bank: {disp.frozenAccount.split('-')[0]}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Detail */}
        <div className="glass-panel fade-up fade-up-2" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '1rem' }}>
            <div>
              <span className="badge badge-purple" style={{ marginBottom: '0.3rem' }}>Target CBS: {bankInfo.cbsSystem} ({bankInfo.bankName})</span>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--text-primary)' }}>Account Action: Partial Lien & Unfreeze</h2>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Nodal Officer: <span style={{ color: 'var(--accent-dark)' }}>{bankInfo.nodalOfficerName}</span></div>
            </div>
            <span className={`badge ${selectedDispute.status === 'UNFROZEN' ? 'badge-emerald' : 'badge-amber'}`} style={{ fontSize: '0.78rem', padding: '0.4rem 0.8rem' }}>
              {selectedDispute.status === 'UNFROZEN' ? '✓ Executed' : 'Pending'}
            </span>
          </div>

          {/* Financial Split */}
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1.5rem',
            backgroundColor: 'rgba(255,255,255,0.5)', padding: '1.25rem', borderRadius: 'var(--radius-sm)',
            border: '1px solid rgba(0,0,0,0.04)', boxShadow: 'var(--shadow-inset)'
          }}>
            <div>
              <div style={{ fontSize: '0.73rem', color: 'var(--text-dim)', fontWeight: 600 }}>Total Balance</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 900, color: 'var(--text-primary)' }}>₹{selectedDispute.totalFrozenAmount.toLocaleString('en-IN')}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.73rem', color: '#c0392b', fontWeight: 600 }}>Disputed Lien Hold</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#e74c3c' }}>₹{lienAmt.toLocaleString('en-IN')}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.73rem', color: '#27ae60', fontWeight: 600 }}>Released Balance</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#27ae60' }}>₹{unfreezeAmt.toLocaleString('en-IN')}</div>
            </div>
          </div>

          {/* Payload */}
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <div style={{ fontSize: '0.83rem', fontWeight: 800, color: 'var(--accent-dark)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Code size={15} /> Layer 6 CBS API Payload ({bankInfo.apiPayloadFormat}):
              </div>
              <span className="badge badge-accent">Cryptographically Signed</span>
            </div>
            <pre className="font-mono" style={{ padding: '1rem', backgroundColor: 'var(--surface-code)', borderRadius: 'var(--radius-sm)', color: '#60a5fa', fontSize: '0.78rem', overflowX: 'auto', maxHeight: '220px' }}>
{generateCbsPayload()}
            </pre>
          </div>

          {/* Live Log */}
          {executionLog.length > 0 && (
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Terminal size={14} /> Live Execution Audit Log:
              </div>
              <div className="font-mono" style={{ backgroundColor: 'var(--surface-code)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.73rem', color: '#27ae60', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                {executionLog.map((log, idx) => <div key={idx}>{log}</div>)}
              </div>
            </div>
          )}

          {/* Execute */}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            {selectedDispute.status === 'UNFROZEN' ? (
              <div className="glass-card" style={{ padding: '0.75rem 1.5rem', borderLeft: '3px solid #27ae60', color: '#27ae60', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle2 size={18} /> CBS Order Executed in {bankInfo.bankName}
              </div>
            ) : (
              <button onClick={handleExecuteLien} className="btn btn-emerald" disabled={executing} style={{ padding: '0.8rem 1.5rem', fontSize: '0.92rem' }}>
                {executing ? <><Sparkles className="animate-pulse-glow" size={17} /> Executing in CBS...</> : <><Zap size={17} /> Execute Partial Lien & Release ₹{unfreezeAmt.toLocaleString('en-IN')}</>}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
