import React from 'react';
import {
  ShieldCheck,
  UserCheck,
  Cpu,
  Building2,
  Lock,
  CheckCircle2,
  Zap,
  BarChart3
} from 'lucide-react';

export default function Header({ activeRole, setActiveRole, disputeCount }) {
  const roles = [
    { id: 'CITIZEN', label: 'Citizen / Merchant Portal', icon: UserCheck, badge: 'Layer 1 & 2' },
    { id: 'FORENSICS', label: 'AI Digital Forensics & XAI', icon: Cpu, badge: 'Layer 3 & 4' },
    { id: 'POLICE', label: 'Police IO Dashboard', icon: ShieldCheck, badge: `Layer 5 & 7 (${disputeCount})` },
    { id: 'BANK', label: 'Bank Nodal Officer (CBS)', icon: Building2, badge: 'Layer 6' },
    { id: 'SECURITY', label: 'Security & Governance', icon: Lock, badge: 'DPDP Act' },
    { id: 'VALIDATION', label: 'Model Validation', icon: BarChart3, badge: '50 Cases' }
  ];

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      background: 'rgba(255, 255, 255, 0.55)',
      backdropFilter: 'saturate(180%) blur(28px)',
      WebkitBackdropFilter: 'saturate(180%) blur(28px)',
      borderBottom: '1px solid rgba(0, 0, 0, 0.06)'
    }}>
      {/* Top Status Banner */}
      <div style={{
        padding: '0.4rem 1.5rem',
        background: 'rgba(255, 255, 255, 0.3)',
        borderBottom: '1px solid rgba(0, 0, 0, 0.04)',
        fontSize: '0.72rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--text-muted)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#27ae60', fontWeight: 700 }}>
            <Zap size={13} /> ADRM 2.0 Engine: Operational
          </span>
          <span style={{ color: 'var(--text-dim)' }}>•</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <CheckCircle2 size={12} color="#2980b9" /> MHA / I4C SOP Compliant (2025/2026)
          </span>
          <span style={{ color: 'var(--text-dim)' }}>•</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <Lock size={12} color="#8e44ad" /> DPDP Act Zero-Knowledge RAM Purge Active
          </span>
        </div>
        <div style={{ color: 'var(--text-dim)', fontFamily: 'var(--font-mono)', fontSize: '0.68rem' }}>
          Session Key: <span style={{ color: 'var(--accent-dark)', fontWeight: 600 }}>HSM-AES256-4091A</span>
        </div>
      </div>

      {/* Main Header */}
      <div style={{
        padding: '0.75rem 1.5rem',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '0.75rem'
      }}>
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, var(--accent), var(--accent-dark))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 16px rgba(193, 154, 107, 0.4)'
          }}>
            <ShieldCheck size={24} color="#ffffff" />
          </div>
          <div>
            <div className="text-gradient-hero" style={{ fontSize: '1.3rem', fontWeight: 900, letterSpacing: '-0.03em' }}>
              ADRM 2.0
            </div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              Automated Dispute Resolution Middleware
            </div>
          </div>
        </div>

        {/* Role Navigation */}
        <nav style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
          {roles.map(r => {
            const Icon = r.icon;
            const isActive = activeRole === r.id;
            return (
              <button
                key={r.id}
                onClick={() => setActiveRole(r.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.5rem 0.85rem',
                  borderRadius: 'var(--radius-pill)',
                  border: isActive ? '1px solid var(--accent)' : '1px solid rgba(0,0,0,0.06)',
                  backgroundColor: isActive ? 'rgba(193, 154, 107, 0.12)' : 'rgba(255, 255, 255, 0.45)',
                  color: isActive ? 'var(--accent-dark)' : 'var(--text-secondary)',
                  fontSize: '0.8rem',
                  fontWeight: isActive ? 700 : 500,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  transition: 'all 0.2s ease',
                  boxShadow: isActive ? '0 2px 12px rgba(193, 154, 107, 0.2)' : 'none'
                }}
              >
                <Icon size={15} color={isActive ? '#a07d52' : '#7a7a9a'} />
                <span>{r.label}</span>
                <span className={`badge ${isActive ? 'badge-accent' : 'badge-blue'}`} style={{ fontSize: '0.62rem', padding: '0.12rem 0.4rem' }}>
                  {r.badge}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
