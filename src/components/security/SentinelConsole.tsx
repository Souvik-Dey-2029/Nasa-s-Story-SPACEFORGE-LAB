import React, { useState, useEffect } from 'react';

interface SecurityIncident {
  id: string;
  timestamp: string;
  category: string;
  severity: 'informational' | 'low' | 'medium' | 'high' | 'critical';
  threatScore: number;
  detectionStatus: string;
  mitigationStatus: string;
  route: string;
  metadata: Record<string, any>;
  sessionId: string;
  sourceIp: string;
  userAgent: string;
  description: string;
  technicalEvidence: Record<string, any>;
  actionsTaken: string[];
  requiresAdminIntervention: boolean;
  notes?: string[];
}

interface SentinelStats {
  systemStatus: string;
  activeThreatLevel: string;
  totalRequestsMonitored: number;
  incidentsLogged: number;
  incidentsBySeverity: Record<string, number>;
  threatsBlocked: number;
  activeSessionsTracked: number;
  lastIncidentTimestamp: string | null;
  serverUptimeSeconds: number;
}

interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target?: string;
  details?: Record<string, any>;
}

interface SentinelConsoleProps {
  onReturnToStory: () => void;
}

class SentinelErrorBoundary extends React.Component<
  { children: React.ReactNode; onReset: () => void },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  componentDidCatch(error: Error, errorInfo: any) {
    console.error('[SentinelConsole] Caught render exception:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            backgroundColor: '#05070a',
            color: '#f8fafc',
            fontFamily: '"JetBrains Mono", monospace',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
          }}
        >
          <div
            style={{
              maxWidth: '520px',
              width: '100%',
              backgroundColor: 'rgba(15, 23, 42, 0.95)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              borderRadius: '12px',
              padding: '32px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.8)',
            }}
          >
            <div style={{ color: '#ef4444', fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.1em', marginBottom: '8px' }}>
              SENTINEL SYSTEM RECOVERY
            </div>
            <h2 style={{ fontSize: '1.25rem', margin: '0 0 12px', color: '#f8fafc' }}>Dashboard Initialization Exception</h2>
            <p style={{ fontSize: '0.82rem', color: '#94a3b8', lineHeight: 1.5, margin: '0 0 20px' }}>
              A rendering exception occurred while synchronizing security telemetry. The core security gateway remains active.
            </p>
            <div
              style={{
                padding: '10px 14px',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.25)',
                borderRadius: '6px',
                color: '#fca5a5',
                fontSize: '0.74rem',
                marginBottom: '24px',
                wordBreak: 'break-all',
              }}
            >
              {this.state.error?.message || 'Unknown component initialization error'}
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => {
                  this.setState({ hasError: false, error: null });
                  window.location.reload();
                }}
                style={{
                  padding: '10px 18px',
                  backgroundColor: '#38bdf8',
                  color: '#020617',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Reload Console
              </button>
              <button
                onClick={() => {
                  sessionStorage.removeItem('sentinel_admin_token');
                  this.setState({ hasError: false, error: null });
                  this.props.onReset();
                }}
                style={{
                  padding: '10px 18px',
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  color: '#f8fafc',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                }}
              >
                Clear Session &amp; Sign Out
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function SentinelConsoleContent({ onReturnToStory }: SentinelConsoleProps) {
  const [token, setToken] = useState<string | null>(() => {
    return typeof window !== 'undefined' ? sessionStorage.getItem('sentinel_admin_token') : null;
  });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isVerifyingSession, setIsVerifyingSession] = useState<boolean>(() => {
    return typeof window !== 'undefined' && Boolean(sessionStorage.getItem('sentinel_admin_token'));
  });
  const [passphrase, setPassphrase] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const [activeTab, setActiveTab] = useState<'overview' | 'incidents' | 'threats' | 'audit' | 'simulation'>('overview');
  const [stats, setStats] = useState<SentinelStats | null>(null);
  const [incidents, setIncidents] = useState<SecurityIncident[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [expandedIncidentId, setExpandedIncidentId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [simulationRunning, setSimulationRunning] = useState(false);
  const [simulationMessage, setSimulationMessage] = useState<string | null>(null);

  // 1. Verify existing session token ON INITIAL MOUNT ONLY
  useEffect(() => {
    const storedToken = typeof window !== 'undefined' ? sessionStorage.getItem('sentinel_admin_token') : null;
    if (!storedToken) {
      setIsVerifyingSession(false);
      setIsAuthenticated(false);
      return;
    }

    let isMounted = true;
    fetch('/api/security/auth', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${storedToken}`,
        'x-sentinel-token': storedToken,
      },
      credentials: 'same-origin',
      body: JSON.stringify({ action: 'verify', token: storedToken }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (!isMounted) return;
        if (data.success && data.valid) {
          setToken(storedToken);
          setIsAuthenticated(true);
        } else {
          sessionStorage.removeItem('sentinel_admin_token');
          setToken(null);
          setIsAuthenticated(false);
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        console.warn('[Sentinel] Session verification error:', err);
        // Do not wipe token on transient network failure; attempt loading dashboard
        setToken(storedToken);
        setIsAuthenticated(true);
      })
      .finally(() => {
        if (isMounted) setIsVerifyingSession(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Fetch Dashboard Data
  const fetchData = async () => {
    const activeToken = token || (typeof window !== 'undefined' ? sessionStorage.getItem('sentinel_admin_token') : null);
    if (!activeToken) return;
    setIsRefreshing(true);
    try {
      const headers = {
        Authorization: `Bearer ${activeToken}`,
        'x-sentinel-token': activeToken,
      };
      const [statsRes, incidentsRes, auditRes] = await Promise.all([
        fetch('/api/security/stats', { headers, credentials: 'same-origin' }).then((r) => r.json()).catch(() => ({ success: false })),
        fetch(`/api/security/incidents?severity=${selectedSeverity}`, { headers, credentials: 'same-origin' }).then((r) => r.json()).catch(() => ({ success: false })),
        fetch('/api/security/audit', { headers, credentials: 'same-origin' }).then((r) => r.json()).catch(() => ({ success: false })),
      ]);

      if (statsRes?.success && statsRes.stats) {
        setStats(statsRes.stats);
      }
      if (incidentsRes?.success && Array.isArray(incidentsRes.incidents)) {
        setIncidents(incidentsRes.incidents);
      }
      if (auditRes?.success) {
        const logs = Array.isArray(auditRes.auditLogs)
          ? auditRes.auditLogs
          : (Array.isArray(auditRes.audit) ? auditRes.audit : []);
        setAuditLogs(logs);
      }

      // If both core endpoints indicate unauthorized session, gracefully return to login
      if (statsRes?.error === 'UNAUTHORIZED' && incidentsRes?.error === 'UNAUTHORIZED') {
        sessionStorage.removeItem('sentinel_admin_token');
        setToken(null);
        setIsAuthenticated(false);
        setAuthError('Session expired or invalidated. Please re-enter your administrator key.');
      }
    } catch (err) {
      console.error('[Sentinel] Error fetching data:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
      const interval = setInterval(fetchData, 8000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, selectedSeverity]);

  // 3. Login Handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passphrase.trim()) return;

    setIsAuthenticating(true);
    setAuthError(null);

    try {
      const res = await fetch('/api/security/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', passphrase }),
      });
      const data = await res.json();

      if (data.success && data.token) {
        sessionStorage.setItem('sentinel_admin_token', data.token);
        setToken(data.token);
        setIsAuthenticated(true);
        setPassphrase('');
      } else {
        setAuthError(
          data.error === 'ACCOUNT_LOCKED_TEMPORARILY'
            ? 'Access locked: Multiple failed attempts detected. Please try again in 15 minutes.'
            : 'Access denied: Invalid administrator authorization key.'
        );
      }
    } catch {
      setAuthError('Connection failure contacting Sentinel Security Gateway.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  // 4. Logout Handler
  const handleLogout = async () => {
    if (token) {
      await fetch('/api/security/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'logout', token }),
      }).catch(() => {});
    }
    sessionStorage.removeItem('sentinel_admin_token');
    setToken(null);
    setIsAuthenticated(false);
  };

  // 5. Update Incident Status
  const handleUpdateStatus = async (
    incidentId: string,
    detectionStatus?: string,
    mitigationStatus?: string,
    note?: string
  ) => {
    if (!token) return;
    try {
      const res = await fetch('/api/security/incidents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          incidentId,
          updates: { detectionStatus, mitigationStatus, note },
        }),
      });
      const data = await res.json();
      if (data.success) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 6. Run Security Threat Simulation Test
  const runSimulation = async (testType: 'ASSET_BURST' | 'REA_AGENT') => {
    if (!token) return;
    setSimulationRunning(true);
    setSimulationMessage(null);
    try {
      const res = await fetch('/api/security/simulate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ testType }),
      });
      const data = await res.json();
      if (data.success && data.incident) {
        setSimulationMessage(
          `Test executed successfully: Incident ${data.incident.id} logged (${data.incident.category}, Threat Score ${data.incident.threatScore}, Mitigation: ${data.incident.mitigationStatus}).`
        );
        fetchData();
      }
    } catch {
      setSimulationMessage('Simulation execution failed.');
    } finally {
      setSimulationRunning(false);
    }
  };

  // ---------------------------------------------------------------------------
  // SESSION INITIALIZATION STATE
  // ---------------------------------------------------------------------------
  if (isVerifyingSession) {
    return (
      <div
        style={{
          minHeight: '100vh',
          backgroundColor: '#05070a',
          color: '#e2e8f0',
          fontFamily: '"JetBrains Mono", monospace',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
        }}
      >
        <div
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            border: '2px solid rgba(56, 189, 248, 0.2)',
            borderTopColor: '#38bdf8',
            animation: 'sentinelSpin 0.8s linear infinite',
            marginBottom: '20px',
          }}
        />
        <div style={{ fontSize: '0.8rem', letterSpacing: '0.14em', color: '#38bdf8', textTransform: 'uppercase' }}>
          Verifying Sentinel Session...
        </div>
        <style>{`
          @keyframes sentinelSpin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // AUTHENTICATION SCREEN
  // ---------------------------------------------------------------------------
  if (!isAuthenticated) {
    return (
      <div
        style={{
          minHeight: '100vh',
          backgroundColor: '#05070a',
          color: '#e2e8f0',
          fontFamily: '"JetBrains Mono", monospace',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          backgroundImage: 'radial-gradient(ellipse at 50% 20%, rgba(14, 165, 233, 0.08) 0%, transparent 70%)',
        }}
      >
        <div
          style={{
            maxWidth: '460px',
            width: '100%',
            backgroundColor: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(56, 189, 248, 0.25)',
            borderRadius: '12px',
            padding: '36px 32px',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8), 0 0 40px rgba(56, 189, 248, 0.1)',
            backdropFilter: 'blur(16px)',
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '4px 12px',
                borderRadius: '999px',
                backgroundColor: 'rgba(56, 189, 248, 0.1)',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                color: '#38bdf8',
                fontSize: '0.72rem',
                letterSpacing: '0.14em',
                marginBottom: '16px',
                textTransform: 'uppercase',
              }}
            >
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#38bdf8' }} />
              SENTINEL DEFENSE GATEWAY
            </div>
            <h1
              style={{
                fontSize: '1.45rem',
                fontWeight: 700,
                letterSpacing: '0.04em',
                color: '#f8fafc',
                margin: '0 0 8px 0',
              }}
            >
              Administrator Console
            </h1>
            <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: 0, lineHeight: 1.5 }}>
              Strict server-side verification required. All access attempts are monitored and recorded.
            </p>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.74rem',
                  letterSpacing: '0.08em',
                  color: '#cbd5e1',
                  marginBottom: '8px',
                  textTransform: 'uppercase',
                }}
              >
                Access Passphrase / Key
              </label>
              <input
                type="password"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                placeholder="Enter Sentinel security key..."
                autoFocus
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  backgroundColor: 'rgba(2, 6, 23, 0.8)',
                  border: '1px solid rgba(148, 163, 184, 0.25)',
                  borderRadius: '6px',
                  color: '#f8fafc',
                  fontFamily: 'inherit',
                  fontSize: '0.88rem',
                  outline: 'none',
                  boxSizing: 'border-box',
                  transition: 'border-color 0.2s',
                }}
              />
            </div>

            {authError && (
              <div
                style={{
                  padding: '10px 14px',
                  backgroundColor: 'rgba(239, 68, 68, 0.12)',
                  border: '1px solid rgba(239, 68, 68, 0.35)',
                  borderRadius: '6px',
                  color: '#f87171',
                  fontSize: '0.78rem',
                  lineHeight: 1.45,
                }}
              >
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={isAuthenticating}
              style={{
                padding: '13px',
                backgroundColor: '#0284c7',
                border: 'none',
                borderRadius: '6px',
                color: '#ffffff',
                fontFamily: 'inherit',
                fontSize: '0.85rem',
                fontWeight: 600,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                cursor: isAuthenticating ? 'not-allowed' : 'pointer',
                opacity: isAuthenticating ? 0.7 : 1,
                boxShadow: '0 4px 14px rgba(2, 132, 199, 0.35)',
                transition: 'background-color 0.2s',
              }}
            >
              {isAuthenticating ? 'Verifying Credentials...' : 'Authenticate & Enter'}
            </button>
          </form>

          <div style={{ marginTop: '24px', textAlign: 'center' }}>
            <button
              type="button"
              onClick={onReturnToStory}
              style={{
                background: 'none',
                border: 'none',
                color: '#64748b',
                fontSize: '0.75rem',
                fontFamily: 'inherit',
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              ← Return to Documentary Story
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // AUTHENTICATED SENTINEL CONSOLE
  // ---------------------------------------------------------------------------
  const severityColors: Record<string, string> = {
    critical: '#ef4444',
    high: '#f97316',
    medium: '#eab308',
    low: '#38bdf8',
    informational: '#94a3b8',
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#05070a',
        color: '#e2e8f0',
        fontFamily: '"JetBrains Mono", monospace',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top Operations Header */}
      <header
        style={{
          borderBottom: '1px solid rgba(56, 189, 248, 0.2)',
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          backdropFilter: 'blur(12px)',
          padding: '14px 28px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              backgroundColor: stats?.systemStatus === 'ATTACK_MITIGATION' ? '#ef4444' : '#22c55e',
              boxShadow: `0 0 12px ${stats?.systemStatus === 'ATTACK_MITIGATION' ? '#ef4444' : '#22c55e'}`,
            }}
          />
          <div>
            <div style={{ fontSize: '0.98rem', fontWeight: 700, letterSpacing: '0.08em', color: '#f8fafc' }}>
              NASA SENTINEL // SECURITY OPERATIONS CONSOLE
            </div>
            <div style={{ fontSize: '0.68rem', color: '#94a3b8', letterSpacing: '0.04em' }}>
              {stats?.activeThreatLevel || 'DEFCON 5 - NORMAL'} &bull; STATUS: {stats?.systemStatus || 'OPERATIONAL'} &bull; UPTIME: {stats?.serverUptimeSeconds || 0}s
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            onClick={fetchData}
            disabled={isRefreshing}
            style={{
              padding: '6px 14px',
              backgroundColor: 'rgba(56, 189, 248, 0.1)',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              borderRadius: '4px',
              color: '#38bdf8',
              fontSize: '0.72rem',
              fontFamily: 'inherit',
              cursor: 'pointer',
            }}
          >
            {isRefreshing ? 'Syncing...' : '↻ Refresh'}
          </button>
          <button
            onClick={handleLogout}
            style={{
              padding: '6px 14px',
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '4px',
              color: '#f87171',
              fontSize: '0.72rem',
              fontFamily: 'inherit',
              cursor: 'pointer',
            }}
          >
            Sign Out
          </button>
          <button
            onClick={onReturnToStory}
            style={{
              padding: '6px 14px',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '4px',
              color: '#f8fafc',
              fontSize: '0.72rem',
              fontFamily: 'inherit',
              cursor: 'pointer',
            }}
          >
            ← Exit to Story
          </button>
        </div>
      </header>

      {/* Main Container */}
      <div style={{ padding: '24px 28px', maxWidth: '1440px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid rgba(148, 163, 184, 0.15)', marginBottom: '24px' }}>
          {[
            { id: 'overview', label: 'Overview & Guard Posture' },
            { id: 'incidents', label: `Incident Reports (${(incidents || []).length})` },
            { id: 'threats', label: 'Threat Monitoring' },
            { id: 'audit', label: `Audit Trail (${(auditLogs || []).length})` },
            { id: 'simulation', label: 'Security Verification & Tests' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                padding: '10px 18px',
                backgroundColor: 'transparent',
                border: 'none',
                borderBottom: activeTab === tab.id ? '2px solid #38bdf8' : '2px solid transparent',
                color: activeTab === tab.id ? '#38bdf8' : '#94a3b8',
                fontSize: '0.8rem',
                fontFamily: 'inherit',
                fontWeight: activeTab === tab.id ? 600 : 400,
                cursor: 'pointer',
                letterSpacing: '0.04em',
                transition: 'all 0.15s ease',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div>
            {/* Top Metric Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '28px' }}>
              <div style={{ backgroundColor: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '8px', padding: '18px' }}>
                <div style={{ fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Total Monitored Requests</div>
                <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#f8fafc', marginTop: '6px' }}>{stats?.totalRequestsMonitored ?? 0}</div>
                <div style={{ fontSize: '0.68rem', color: '#38bdf8', marginTop: '4px' }}>Real-time Gateway Traffic</div>
              </div>

              <div style={{ backgroundColor: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: '8px', padding: '18px' }}>
                <div style={{ fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Threats Intercepted / Blocked</div>
                <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#ef4444', marginTop: '6px' }}>{stats?.threatsBlocked ?? 0}</div>
                <div style={{ fontSize: '0.68rem', color: '#f87171', marginTop: '4px' }}>Automated Scrapers & REA</div>
              </div>

              <div style={{ backgroundColor: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(249, 115, 22, 0.25)', borderRadius: '8px', padding: '18px' }}>
                <div style={{ fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Total Recorded Incidents</div>
                <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#f97316', marginTop: '6px' }}>{stats?.incidentsLogged ?? 0}</div>
                <div style={{ fontSize: '0.68rem', color: '#fb923c', marginTop: '4px' }}>
                  Critical: {stats?.incidentsBySeverity?.critical ?? 0} &bull; High: {stats?.incidentsBySeverity?.high ?? 0}
                </div>
              </div>

              <div style={{ backgroundColor: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(34, 197, 94, 0.25)', borderRadius: '8px', padding: '18px' }}>
                <div style={{ fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Active Session Buckets</div>
                <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#22c55e', marginTop: '6px' }}>{stats?.activeSessionsTracked ?? 0}</div>
                <div style={{ fontSize: '0.68rem', color: '#4ade80', marginTop: '4px' }}>Monitored Client Sessions</div>
              </div>
            </div>

            {/* Security Posture Status */}
            <div style={{ backgroundColor: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(148, 163, 184, 0.15)', borderRadius: '8px', padding: '22px', marginBottom: '28px' }}>
              <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#f8fafc', marginBottom: '16px' }}>
                Active Layered Defense Posture
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
                {[
                  {
                    title: 'Anti-Download Protection',
                    desc: 'Inline Content-Disposition enforced on all 3D GLB, textures & audio assets. Direct browser file attachments disabled.',
                    active: true,
                  },
                  {
                    title: 'Anti-REA & AI-Agent Defense',
                    desc: 'Multi-signal behavioral entropy inspection and headless browser heuristic analysis active.',
                    active: true,
                  },
                  {
                    title: 'Source Code & Secret Shielding',
                    desc: 'Production source-maps disabled. No API keys or service role secrets exposed in client bundles.',
                    active: true,
                  },
                  {
                    title: 'Strict HTTP Security Headers',
                    desc: 'CSP, HSTS, X-Content-Type-Options: nosniff, Referrer-Policy, and X-Frame-Options: DENY enforced.',
                    active: true,
                  },
                  {
                    title: 'Brute-Force & Credential Lockout',
                    desc: 'Constant-time verification with automatic 15-minute IP lockout after 5 failed attempts.',
                    active: true,
                  },
                  {
                    title: 'Hotlink & Cross-Origin Protection',
                    desc: 'Unauthorized external domain hotlinking of 3D models and textures intercepted.',
                    active: true,
                  },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '14px',
                      backgroundColor: 'rgba(2, 6, 23, 0.5)',
                      borderRadius: '6px',
                      border: '1px solid rgba(56, 189, 248, 0.15)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#f8fafc' }}>{item.title}</span>
                      <span style={{ fontSize: '0.65rem', color: '#22c55e', backgroundColor: 'rgba(34, 197, 94, 0.15)', padding: '2px 8px', borderRadius: '4px' }}>
                        ACTIVE
                      </span>
                    </div>
                    <p style={{ fontSize: '0.72rem', color: '#94a3b8', margin: 0, lineHeight: 1.45 }}>{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Incidents Quick View */}
            <div>
              <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#f8fafc', marginBottom: '14px' }}>
                Recent Security Incidents
              </div>
              {(incidents || []).length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', color: '#64748b', backgroundColor: 'rgba(15, 23, 42, 0.4)', borderRadius: '6px' }}>
                  No security incidents recorded. System functioning normally.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {(incidents || []).slice(0, 5).map((inc) => (
                    <div
                      key={inc.id}
                      style={{
                        padding: '12px 16px',
                        backgroundColor: 'rgba(15, 23, 42, 0.6)',
                        borderLeft: `4px solid ${severityColors[inc.severity] || '#94a3b8'}`,
                        borderRadius: '4px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: severityColors[inc.severity] || '#94a3b8' }}>
                            [{(inc.severity || 'info').toUpperCase()}]
                          </span>
                          <span style={{ fontSize: '0.78rem', color: '#f8fafc', fontWeight: 600 }}>{inc.id}</span>
                          <span style={{ fontSize: '0.72rem', color: '#64748b' }}>{inc.category}</span>
                        </div>
                        <div style={{ fontSize: '0.74rem', color: '#cbd5e1', marginTop: '4px' }}>{inc.description}</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{inc.timestamp ? new Date(inc.timestamp).toLocaleTimeString() : 'N/A'}</div>
                        <div style={{ fontSize: '0.68rem', color: inc.mitigationStatus === 'blocked' ? '#ef4444' : '#eab308', textTransform: 'uppercase' }}>
                          {inc.mitigationStatus || 'monitored'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: INCIDENT REPORTS */}
        {activeTab === 'incidents' && (
          <div>
            {/* Filter Toolbar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
              <span style={{ fontSize: '0.74rem', color: '#94a3b8', textTransform: 'uppercase' }}>Filter Severity:</span>
              {['all', 'critical', 'high', 'medium', 'low', 'informational'].map((sev) => (
                <button
                  key={sev}
                  onClick={() => setSelectedSeverity(sev)}
                  style={{
                    padding: '4px 12px',
                    borderRadius: '4px',
                    border: '1px solid rgba(148, 163, 184, 0.25)',
                    backgroundColor: selectedSeverity === sev ? 'rgba(56, 189, 248, 0.2)' : 'transparent',
                    color: selectedSeverity === sev ? '#38bdf8' : '#94a3b8',
                    fontSize: '0.7rem',
                    fontFamily: 'inherit',
                    cursor: 'pointer',
                    textTransform: 'uppercase',
                  }}
                >
                  {sev}
                </button>
              ))}
            </div>

            {(incidents || []).length === 0 ? (
              <div style={{ padding: '36px', textAlign: 'center', color: '#64748b', backgroundColor: 'rgba(15, 23, 42, 0.4)', borderRadius: '8px' }}>
                No incidents match the selected severity filter.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {(incidents || []).map((inc) => {
                  const isExpanded = expandedIncidentId === inc.id;
                  return (
                    <div
                      key={inc.id}
                      style={{
                        backgroundColor: 'rgba(15, 23, 42, 0.7)',
                        border: '1px solid rgba(148, 163, 184, 0.15)',
                        borderLeft: `4px solid ${severityColors[inc.severity] || '#94a3b8'}`,
                        borderRadius: '6px',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        onClick={() => setExpandedIncidentId(isExpanded ? null : inc.id)}
                        style={{
                          padding: '14px 18px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          cursor: 'pointer',
                          userSelect: 'none',
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span
                              style={{
                                fontSize: '0.68rem',
                                fontWeight: 700,
                                padding: '2px 8px',
                                borderRadius: '4px',
                                backgroundColor: `${severityColors[inc.severity] || '#94a3b8'}20`,
                                color: severityColors[inc.severity] || '#94a3b8',
                              }}
                            >
                              {(inc.severity || 'info').toUpperCase()}
                            </span>
                            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#f8fafc' }}>{inc.id}</span>
                            <span style={{ fontSize: '0.72rem', color: '#38bdf8' }}>{inc.category}</span>
                            <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Score: {inc.threatScore}/100</span>
                          </div>
                          <div style={{ fontSize: '0.76rem', color: '#cbd5e1', marginTop: '6px' }}>{inc.description}</div>
                        </div>

                        <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: '16px' }}>
                          <div>
                            <div style={{ fontSize: '0.68rem', color: '#94a3b8' }}>{inc.timestamp ? new Date(inc.timestamp).toLocaleString() : 'N/A'}</div>
                            <div style={{ fontSize: '0.7rem', color: inc.mitigationStatus === 'blocked' ? '#ef4444' : '#eab308' }}>
                              Status: {(inc.detectionStatus || 'detected').toUpperCase()} ({inc.mitigationStatus || 'monitored'})
                            </div>
                          </div>
                          <span style={{ color: '#64748b', fontSize: '0.8rem' }}>{isExpanded ? '▲' : '▼'}</span>
                        </div>
                      </div>

                      {/* Expandable Technical Evidence & Action Drawer */}
                      {isExpanded && (
                        <div
                          style={{
                            padding: '16px 18px',
                            backgroundColor: 'rgba(2, 6, 23, 0.6)',
                            borderTop: '1px solid rgba(148, 163, 184, 0.12)',
                            fontSize: '0.74rem',
                          }}
                        >
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px', marginBottom: '14px' }}>
                            <div>
                              <div style={{ color: '#94a3b8', fontSize: '0.68rem', textTransform: 'uppercase' }}>Target Route / Endpoint</div>
                              <div style={{ color: '#f8fafc', wordBreak: 'break-all' }}>{inc.route}</div>
                            </div>
                            <div>
                              <div style={{ color: '#94a3b8', fontSize: '0.68rem', textTransform: 'uppercase' }}>Client Source IP</div>
                              <div style={{ color: '#f8fafc' }}>{inc.sourceIp}</div>
                            </div>
                            <div>
                              <div style={{ color: '#94a3b8', fontSize: '0.68rem', textTransform: 'uppercase' }}>Session Identifier</div>
                              <div style={{ color: '#f8fafc' }}>{inc.sessionId}</div>
                            </div>
                            <div>
                              <div style={{ color: '#94a3b8', fontSize: '0.68rem', textTransform: 'uppercase' }}>User-Agent</div>
                              <div style={{ color: '#cbd5e1', wordBreak: 'break-all', fontSize: '0.7rem' }}>{inc.userAgent}</div>
                            </div>
                          </div>

                          <div style={{ marginBottom: '14px' }}>
                            <div style={{ color: '#94a3b8', fontSize: '0.68rem', textTransform: 'uppercase', marginBottom: '4px' }}>
                              Technical Evidence & Request Metrics
                            </div>
                            <pre
                              style={{
                                margin: 0,
                                padding: '10px',
                                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                                borderRadius: '4px',
                                color: '#38bdf8',
                                fontSize: '0.7rem',
                                overflowX: 'auto',
                              }}
                            >
                              {JSON.stringify(inc.technicalEvidence, null, 2)}
                            </pre>
                          </div>

                          {/* Admin Resolution Buttons */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '12px', borderTop: '1px solid rgba(148, 163, 184, 0.1)', paddingTop: '12px' }}>
                            <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Update Resolution:</span>
                            <button
                              onClick={() => handleUpdateStatus(inc.id, 'mitigated', 'blocked', 'Administrator verified mitigation.')}
                              style={{
                                padding: '4px 10px',
                                backgroundColor: 'rgba(34, 197, 94, 0.15)',
                                border: '1px solid rgba(34, 197, 94, 0.3)',
                                color: '#4ade80',
                                borderRadius: '4px',
                                fontSize: '0.7rem',
                                fontFamily: 'inherit',
                                cursor: 'pointer',
                              }}
                            >
                              Mark Mitigated
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(inc.id, 'investigating', inc.mitigationStatus, 'Under administrator investigation.')}
                              style={{
                                padding: '4px 10px',
                                backgroundColor: 'rgba(234, 179, 8, 0.15)',
                                border: '1px solid rgba(234, 179, 8, 0.3)',
                                color: '#facc15',
                                borderRadius: '4px',
                                fontSize: '0.7rem',
                                fontFamily: 'inherit',
                                cursor: 'pointer',
                              }}
                            >
                              Mark Investigating
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(inc.id, 'false_positive', 'monitored', 'Classified as false positive by administrator.')}
                              style={{
                                padding: '4px 10px',
                                backgroundColor: 'rgba(148, 163, 184, 0.15)',
                                border: '1px solid rgba(148, 163, 184, 0.3)',
                                color: '#94a3b8',
                                borderRadius: '4px',
                                fontSize: '0.7rem',
                                fontFamily: 'inherit',
                                cursor: 'pointer',
                              }}
                            >
                              Mark False Positive
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: THREAT MONITORING */}
        {activeTab === 'threats' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
            <div style={{ backgroundColor: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(148, 163, 184, 0.15)', borderRadius: '8px', padding: '20px' }}>
              <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#f8fafc', marginBottom: '14px' }}>
                Threat Detection Heuristics
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.76rem' }}>
                <div style={{ padding: '10px', backgroundColor: 'rgba(2, 6, 23, 0.5)', borderRadius: '6px' }}>
                  <div style={{ color: '#38bdf8', fontWeight: 600 }}>1. Rapid Request Velocity</div>
                  <div style={{ color: '#94a3b8', marginTop: '4px' }}>Threshold: &gt; 30 requests / 10s (Medium Risk), &gt; 60 requests / 10s (High Risk).</div>
                </div>
                <div style={{ padding: '10px', backgroundColor: 'rgba(2, 6, 23, 0.5)', borderRadius: '6px' }}>
                  <div style={{ color: '#38bdf8', fontWeight: 600 }}>2. 3D Model Enumeration Pattern</div>
                  <div style={{ color: '#94a3b8', marginTop: '4px' }}>Threshold: &gt; 15 consecutive GLB or texture requests without human reading delay.</div>
                </div>
                <div style={{ padding: '10px', backgroundColor: 'rgba(2, 6, 23, 0.5)', borderRadius: '6px' }}>
                  <div style={{ color: '#38bdf8', fontWeight: 600 }}>3. Headless REA Agent Telemetry</div>
                  <div style={{ color: '#94a3b8', marginTop: '4px' }}>Detects navigator.webdriver, zero-entropy linear mouse paths, and automated browser frameworks.</div>
                </div>
                <div style={{ padding: '10px', backgroundColor: 'rgba(2, 6, 23, 0.5)', borderRadius: '6px' }}>
                  <div style={{ color: '#38bdf8', fontWeight: 600 }}>4. Hotlink & Cross-Origin Extraction</div>
                  <div style={{ color: '#94a3b8', marginTop: '4px' }}>Intercepts asset requests with foreign Referer or Origin headers attempting remote asset mirroring.</div>
                </div>
              </div>
            </div>

            <div style={{ backgroundColor: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(148, 163, 184, 0.15)', borderRadius: '8px', padding: '20px' }}>
              <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#f8fafc', marginBottom: '14px' }}>
                Active Defense Scoring Matrix
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', backgroundColor: 'rgba(34, 197, 94, 0.1)', borderRadius: '4px' }}>
                  <span>Low Risk (0 - 39)</span>
                  <span style={{ color: '#4ade80' }}>PASSIVE MONITORING</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', backgroundColor: 'rgba(234, 179, 8, 0.1)', borderRadius: '4px' }}>
                  <span>Medium Risk (40 - 69)</span>
                  <span style={{ color: '#facc15' }}>THROTTLE &amp; RATE-LIMIT (429)</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', backgroundColor: 'rgba(249, 115, 22, 0.1)', borderRadius: '4px' }}>
                  <span>High Risk (70 - 89)</span>
                  <span style={{ color: '#fb923c' }}>BLOCK (403) &amp; RECORD INCIDENT</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', backgroundColor: 'rgba(239, 68, 68, 0.15)', borderRadius: '4px' }}>
                  <span>Critical Risk (90 - 100)</span>
                  <span style={{ color: '#f87171' }}>IMMEDIATE LOCKOUT &amp; ADMIN ALERT</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: AUDIT TRAIL */}
        {activeTab === 'audit' && (
          <div style={{ backgroundColor: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(148, 163, 184, 0.15)', borderRadius: '8px', padding: '20px' }}>
            <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#f8fafc', marginBottom: '14px' }}>
              Administrator &amp; Gateway Security Audit Log
            </div>
            {(auditLogs || []).length === 0 ? (
              <div style={{ color: '#64748b', fontSize: '0.78rem', textAlign: 'center', padding: '20px' }}>No audit actions recorded yet.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {(auditLogs || []).map((entry) => (
                  <div
                    key={entry.id}
                    style={{
                      padding: '10px 14px',
                      backgroundColor: 'rgba(2, 6, 23, 0.5)',
                      borderRadius: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '0.74rem',
                    }}
                  >
                    <div>
                      <span style={{ color: '#38bdf8', fontWeight: 600 }}>[{entry.actor}]</span>{' '}
                      <span style={{ color: '#f8fafc' }}>{entry.action}</span>{' '}
                      {entry.target && <span style={{ color: '#94a3b8' }}>on {entry.target}</span>}
                    </div>
                    <div style={{ color: '#64748b', fontSize: '0.68rem' }}>{new Date(entry.timestamp).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: SECURITY SIMULATION & TESTS */}
        {activeTab === 'simulation' && (
          <div style={{ backgroundColor: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(148, 163, 184, 0.15)', borderRadius: '8px', padding: '24px' }}>
            <div style={{ fontSize: '0.92rem', fontWeight: 600, color: '#f8fafc', marginBottom: '8px' }}>
              Interactive Security Threat Verification &amp; Auditor
            </div>
            <p style={{ fontSize: '0.78rem', color: '#94a3b8', margin: '0 0 20px 0', lineHeight: 1.5 }}>
              Administrators can execute controlled simulated threat scenarios against the Sentinel Defense Gateway to verify that detection, scoring, rate-limiting, and incident recording execute correctly.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginBottom: '20px' }}>
              <div style={{ padding: '16px', backgroundColor: 'rgba(2, 6, 23, 0.6)', border: '1px solid rgba(249, 115, 22, 0.25)', borderRadius: '6px' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#fb923c' }}>Test A: Automated 3D Asset Burst Scraping</div>
                <p style={{ fontSize: '0.72rem', color: '#94a3b8', margin: '6px 0 14px 0' }}>
                  Simulates an automated scraper enumerating 18 GLB models and textures in rapid 1.2s succession.
                </p>
                <button
                  disabled={simulationRunning}
                  onClick={() => runSimulation('ASSET_BURST')}
                  style={{
                    padding: '8px 14px',
                    backgroundColor: 'rgba(249, 115, 22, 0.2)',
                    border: '1px solid rgba(249, 115, 22, 0.4)',
                    color: '#fb923c',
                    borderRadius: '4px',
                    fontSize: '0.74rem',
                    fontFamily: 'inherit',
                    cursor: simulationRunning ? 'not-allowed' : 'pointer',
                  }}
                >
                  {simulationRunning ? 'Executing Test...' : 'Simulate Asset Burst Attack'}
                </button>
              </div>

              <div style={{ padding: '16px', backgroundColor: 'rgba(2, 6, 23, 0.6)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: '6px' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#f87171' }}>Test B: Headless REA AI-Agent Extraction</div>
                <p style={{ fontSize: '0.72rem', color: '#94a3b8', margin: '6px 0 14px 0' }}>
                  Simulates a headless browser agent attempting automated reverse-engineering of WebGL shaders and model meshes.
                </p>
                <button
                  disabled={simulationRunning}
                  onClick={() => runSimulation('REA_AGENT')}
                  style={{
                    padding: '8px 14px',
                    backgroundColor: 'rgba(239, 68, 68, 0.2)',
                    border: '1px solid rgba(239, 68, 68, 0.4)',
                    color: '#f87171',
                    borderRadius: '4px',
                    fontSize: '0.74rem',
                    fontFamily: 'inherit',
                    cursor: simulationRunning ? 'not-allowed' : 'pointer',
                  }}
                >
                  {simulationRunning ? 'Executing Test...' : 'Simulate REA Agent Extraction'}
                </button>
              </div>
            </div>

            {simulationMessage && (
              <div
                style={{
                  padding: '12px 16px',
                  backgroundColor: 'rgba(56, 189, 248, 0.12)',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  borderRadius: '6px',
                  color: '#38bdf8',
                  fontSize: '0.76rem',
                }}
              >
                {simulationMessage}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SentinelConsole(props: SentinelConsoleProps) {
  return (
    <SentinelErrorBoundary onReset={props.onReturnToStory}>
      <SentinelConsoleContent {...props} />
    </SentinelErrorBoundary>
  );
}

