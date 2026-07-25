// ============================================================================
// ADRM 2.0 — Express Server Entry Point
// ============================================================================
const express = require('express');
const cors = require('cors');
const path = require('path');
const { seed } = require('./db/seed');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ─────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Request logger
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.originalUrl} → ${res.statusCode} (${ms}ms)`);
  });
  next();
});

// ── API Routes ────────────────────────────────────────────────────────
app.use('/api', apiRoutes);

// ── Health Check ──────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'operational',
    engine: 'ADRM 2.0 Backend',
    version: '2.0.0',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    database: 'SQLite (sql.js)',
    endpoints: {
      disputes: '/api/disputes',
      banks: '/api/banks',
      validation: '/api/validation/stats',
      security: '/api/security/events',
      health: '/api/health'
    }
  });
});

// ── Serve Frontend (Production) ───────────────────────────────────────
const distPath = path.join(__dirname, '..', 'dist');
app.use(express.static(distPath));
app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

// ── Start Server ──────────────────────────────────────────────────────
async function start() {
  // Seed database on first run
  await seed();

  app.listen(PORT, () => {
    console.log('');
    console.log('  ╔══════════════════════════════════════════════════╗');
    console.log('  ║  ADRM 2.0 — Backend API Server                  ║');
    console.log(`  ║  Running on: http://localhost:${PORT}              ║`);
    console.log('  ║  Database:   SQLite (server/db/adrm.db)          ║');
    console.log('  ║  Endpoints:  12 REST APIs                        ║');
    console.log('  ╚══════════════════════════════════════════════════╝');
    console.log('');
    console.log('  API Endpoints:');
    console.log('  ├─ GET    /api/health              Health check');
    console.log('  ├─ GET    /api/banks               List all banks');
    console.log('  ├─ GET    /api/disputes             List disputes');
    console.log('  ├─ GET    /api/disputes/:id         Get dispute');
    console.log('  ├─ POST   /api/disputes             Create dispute');
    console.log('  ├─ POST   /api/disputes/:id/forensics  Re-run AI');
    console.log('  ├─ POST   /api/disputes/:id/approve    IO approve');
    console.log('  ├─ POST   /api/disputes/:id/reject     IO reject');
    console.log('  ├─ GET    /api/disputes/:id/cbs-payload CBS preview');
    console.log('  ├─ POST   /api/disputes/:id/execute     CBS execute');
    console.log('  ├─ GET    /api/validation/stats     Validation report');
    console.log('  ├─ GET    /api/security/events      Security log');
    console.log('  └─ POST   /api/security/ram-purge   Trigger RAM purge');
    console.log('');
  });
}

start().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
