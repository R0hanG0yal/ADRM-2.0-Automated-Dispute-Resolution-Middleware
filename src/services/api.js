// ============================================================================
// ADRM 2.0 — Frontend API Client (Connects React to Express Backend)
// ============================================================================

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

async function apiFetch(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  };
  const res = await fetch(url, config);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `API Error: ${res.status}`);
  return data;
}

// ── Disputes ──────────────────────────────────────────────────────────
export async function fetchDisputes(filters = {}) {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.bank_key) params.set('bank_key', filters.bank_key);
  if (filters.category) params.set('category', filters.category);
  if (filters.search) params.set('search', filters.search);
  const query = params.toString();
  return apiFetch(`/disputes${query ? '?' + query : ''}`);
}

export async function fetchDispute(id) {
  return apiFetch(`/disputes/${id}`);
}

export async function createDispute(disputeData) {
  return apiFetch('/disputes', {
    method: 'POST',
    body: JSON.stringify(disputeData),
  });
}

// ── Forensics ─────────────────────────────────────────────────────────
export async function rerunForensics(disputeId) {
  return apiFetch(`/disputes/${disputeId}/forensics`, { method: 'POST' });
}

// ── Police IO ─────────────────────────────────────────────────────────
export async function approveDispute(disputeId, officerData = {}) {
  return apiFetch(`/disputes/${disputeId}/approve`, {
    method: 'POST',
    body: JSON.stringify(officerData),
  });
}

export async function rejectDispute(disputeId, reason = '') {
  return apiFetch(`/disputes/${disputeId}/reject`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });
}

// ── Bank CBS ──────────────────────────────────────────────────────────
export async function getCBSPayload(disputeId) {
  return apiFetch(`/disputes/${disputeId}/cbs-payload`);
}

export async function executeCBS(disputeId) {
  return apiFetch(`/disputes/${disputeId}/execute`, { method: 'POST' });
}

// ── Banks ─────────────────────────────────────────────────────────────
export async function fetchBanks() {
  return apiFetch('/banks');
}

// ── Validation ────────────────────────────────────────────────────────
export async function fetchValidationStats() {
  return apiFetch('/validation/stats');
}

// ── Security ──────────────────────────────────────────────────────────
export async function fetchSecurityEvents() {
  return apiFetch('/security/events');
}

export async function triggerRAMPurge() {
  return apiFetch('/security/ram-purge', { method: 'POST' });
}

// ── Audit ─────────────────────────────────────────────────────────────
export async function fetchAuditLog(disputeId) {
  return apiFetch(`/audit/${disputeId}`);
}

// ── Health ─────────────────────────────────────────────────────────────
export async function checkHealth() {
  return apiFetch('/health');
}
