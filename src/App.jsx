import React, { useState } from 'react';
import Header from './components/Header';
import CitizenPortal from './components/CitizenPortal';
import ForensicsEngine from './components/ForensicsEngine';
import PoliceDashboard from './components/PoliceDashboard';
import BankDashboard from './components/BankDashboard';
import SecurityPanel from './components/SecurityPanel';
import ValidationDashboard from './components/ValidationDashboard';
import { INITIAL_DISPUTES } from './data/mockData';

export default function App() {
  const [activeRole, setActiveRole] = useState('CITIZEN');
  const [disputes, setDisputes] = useState(INITIAL_DISPUTES);
  const [selectedDisputeForForensics, setSelectedDisputeForForensics] = useState(INITIAL_DISPUTES[0]);

  const handleAddNewDispute = (newDispute) => {
    setDisputes(prev => [newDispute, ...prev]);
    setSelectedDisputeForForensics(newDispute);
  };

  const handleViewForensics = (disputeObj) => {
    setSelectedDisputeForForensics(disputeObj);
    setActiveRole('FORENSICS');
  };

  const handleSwitchToPoliceFromForensics = () => {
    setActiveRole('POLICE');
  };

  const handleApproveToBank = (disputeId) => {
    setDisputes(prev => prev.map(d =>
      d.id === disputeId
        ? { ...d, status: 'BANK_PENDING', legalDrafting: { ...d.legalDrafting, courtAppGenerated: true } }
        : d
    ));
    setActiveRole('BANK');
  };

  const handleExecuteUnfreeze = (disputeId) => {
    setDisputes(prev => prev.map(d =>
      d.id === disputeId
        ? { ...d, status: 'UNFROZEN', bankDetails: { ...d.bankDetails, executionStatus: 'EXECUTED_SUCCESS' } }
        : d
    ));
  };

  const handleRejectDispute = (disputeId) => {
    setDisputes(prev => prev.map(d =>
      d.id === disputeId ? { ...d, status: 'REJECTED' } : d
    ));
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {/* Ambient Floating Orbs */}
      <div className="ambient-orbs">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
        <div className="orb orb-4" />
      </div>

      {/* Navigation */}
      <Header
        activeRole={activeRole}
        setActiveRole={setActiveRole}
        disputeCount={disputes.filter(d => d.status !== 'UNFROZEN').length}
      />

      {/* Main Content */}
      <main style={{ flex: 1, paddingBottom: '3rem', position: 'relative', zIndex: 1 }}>
        {activeRole === 'CITIZEN' && (
          <CitizenPortal
            disputes={disputes}
            onAddNewDispute={handleAddNewDispute}
            onViewForensics={handleViewForensics}
          />
        )}
        {activeRole === 'FORENSICS' && (
          <ForensicsEngine
            dispute={selectedDisputeForForensics || disputes[0]}
            onSwitchToPolice={handleSwitchToPoliceFromForensics}
          />
        )}
        {activeRole === 'POLICE' && (
          <PoliceDashboard
            disputes={disputes}
            onApproveToBank={handleApproveToBank}
            onRejectDispute={handleRejectDispute}
          />
        )}
        {activeRole === 'BANK' && (
          <BankDashboard
            disputes={disputes}
            onExecuteUnfreeze={handleExecuteUnfreeze}
          />
        )}
        {activeRole === 'SECURITY' && <SecurityPanel />}
        {activeRole === 'VALIDATION' && <ValidationDashboard />}
      </main>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid rgba(0,0,0,0.06)',
        padding: '1.25rem 1.5rem',
        textAlign: 'center',
        fontSize: '0.75rem',
        color: 'var(--text-muted)',
        background: 'rgba(255,255,255,0.45)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        position: 'relative',
        zIndex: 1
      }}>
        <div style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
          ADRM 2.0 (Automated Dispute Resolution Middleware) • Policy-Compliant Account Unfreeze Architecture
        </div>
        <div style={{ marginTop: '0.25rem' }}>
          Aligned with Bharatiya Nagarik Suraksha Sanhita (BNSS 2023), MHA I4C SOP & Digital Personal Data Protection (DPDP) Act.
        </div>
      </footer>
    </div>
  );
}
