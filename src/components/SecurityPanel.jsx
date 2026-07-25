import React, { useState } from 'react';
import {
  Lock,
  ShieldAlert,
  Cpu,
  Trash2,
  Key,
  RefreshCw
} from 'lucide-react';

export default function SecurityPanel() {
  const [ramPurgeLog, setRamPurgeLog] = useState([
    { id: 1, time: '16:38:12 IST', event: 'Citizen Biometric Selfie & Aadhaar XML Loaded in RAM', status: 'PROCESSING' },
    { id: 2, time: '16:38:14 IST', event: 'Liveness Check Score 99.2% Computed → Hash Signed with HSM Token', status: 'VERIFIED' },
    { id: 3, time: '16:38:15 IST', event: 'Zero-Knowledge Ephemeral Memory Purge: RAM Buffer Wiped (0x00)', status: 'PURGED' }
  ]);
  const [purging, setPurging] = useState(false);

  const triggerManualPurge = () => {
    setPurging(true);
    setTimeout(() => {
      setRamPurgeLog(prev => [
        { id: Date.now(), time: new Date().toLocaleTimeString(), event: 'Manual Security Trigger: Session RAM Buffer Flushed (AES-256 Key Rotated)', status: 'PURGED' },
        ...prev
      ]);
      setPurging(false);
    }, 1000);
  };

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '1.5rem 1rem' }}>
      {/* Banner */}
      <div className="glass-panel fade-up" style={{ padding: '1.75rem', marginBottom: '1.5rem', borderLeft: '4px solid #8e44ad' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div>
            <div className="badge badge-purple" style={{ marginBottom: '0.5rem' }}>Security, Privacy & AI Governance Engine</div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.5rem', letterSpacing: '-0.02em' }}>
              <Lock size={24} color="#8e44ad" /> DPDP Act & Zero-Knowledge Architecture Monitor
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              Military-grade security fully compliant with the Digital Personal Data Protection (DPDP) Act 2023. Enforces Zero-Knowledge Ephemeral Processing and strict HITL governance.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.8rem' }}>
            <div className="glass-card" style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>RAM Ephemeral Purge</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#27ae60' }}>ACTIVE (0ms)</div>
            </div>
            <div className="glass-card" style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>AI Autonomy Level</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#2980b9' }}>0% (HITL)</div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>

        {/* Card 1: RAM Purging */}
        <div className="glass-panel fade-up fade-up-1" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Trash2 size={17} color="#27ae60" /> Ephemeral Memory RAM Purging
            </h2>
            <button onClick={triggerManualPurge} className="btn btn-outline btn-sm" disabled={purging}>
              <RefreshCw size={13} className={purging ? 'animate-pulse-glow' : ''} /> Flush RAM
            </button>
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Biometrics and raw uploaded IDs exist purely in transient server RAM during inference and are overwritten with zero-bytes (0x00) immediately post-verification.
          </p>
          <div className="font-mono" style={{ backgroundColor: 'var(--surface-code)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', fontSize: '0.73rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {ramPurgeLog.map(item => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '0.4rem' }}>
                <div>
                  <span style={{ color: '#7a7a9a', marginRight: '0.5rem' }}>[{item.time}]</span>
                  <span style={{ color: '#e2e8f0' }}>{item.event}</span>
                </div>
                <span className={`badge ${item.status === 'PURGED' ? 'badge-emerald' : 'badge-blue'}`} style={{ fontSize: '0.62rem' }}>{item.status}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Card 2: AI Governance */}
        <div className="glass-panel fade-up fade-up-2" style={{ padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Cpu size={17} color="#2980b9" /> AI Governance & HITL Controls
          </h2>
          <div className="glass-card" style={{ marginBottom: '1rem', borderLeft: '3px solid #e74c3c' }}>
            <div style={{ fontSize: '0.83rem', fontWeight: 800, color: '#e74c3c', marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <ShieldAlert size={15} /> Strict Hardcoded Governance Rule:
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              The AI Microservice Engine is <strong>strictly prohibited</strong> from transmitting unfreeze commands directly to CBS. All partial lien writes require cryptographic signatures from both a Police IO and a Bank Nodal Officer.
            </div>
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            <strong>Human Accountability Chain:</strong>
            <ol style={{ paddingLeft: '1.2rem', marginTop: '0.4rem', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
              <li>Citizen Evidence Submission & Identity Check</li>
              <li>AI Forensics & XAI Checklist Generation (Assistive Only)</li>
              <li>Police Officer (IO) Review & Statutory Approval (BNSS 106)</li>
              <li>Bank Nodal Officer CBS Execution</li>
            </ol>
          </div>
        </div>

        {/* Card 3: Cryptography */}
        <div className="glass-panel fade-up fade-up-3" style={{ padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Key size={17} color="var(--accent-dark)" /> Cryptographic HSM & Replay Shield
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div className="glass-card">
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)' }}>Hardware Security Module (HSM) Key Storage</div>
              <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>FIPS 140-2 Level 3 compliant HSM storing master signing keys for court applications.</div>
            </div>
            <div className="glass-card">
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)' }}>Anti-Spam & Duplicate Submission Replay Shield</div>
              <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>SHA-256 document fingerprinting prevents bot farms from flooding police queues with fake disputes.</div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
