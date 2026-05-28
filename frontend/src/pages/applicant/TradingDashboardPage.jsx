import { useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';

import { useAuth } from '../../context/AuthContext';
import { useApplication } from '../../hooks/useApplications';
import { useDepositoryRefs } from '../../hooks/useDepository';
import { useActiveSegments } from '../../hooks/useSegmentActivations';
import { ApplicationStatus } from '../../utils/applicationStatus';
import { DepositoryStatus, DepositoryStatusLabel } from '../../utils/depository';
import { ALL_SEGMENTS, segmentMeta } from '../../utils/segmentMeta';

import '../../styles/landing.css';

function BrandMark({ size = 28 }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" width={size} height={size} aria-hidden="true">
      <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="1.6" />
      <ellipse cx="16" cy="16" rx="14" ry="6" stroke="currentColor" strokeWidth="1.6" transform="rotate(45 16 16)" />
      <ellipse cx="16" cy="16" rx="14" ry="6" stroke="currentColor" strokeWidth="1.6" transform="rotate(-45 16 16)" />
      <circle cx="16" cy="16" r="2.4" fill="currentColor" />
    </svg>
  );
}

function StatusPill({ status }) {
  const isMapped = status === DepositoryStatus.MAPPED;
  const isFailed = status === DepositoryStatus.FAILED;
  const color = isMapped ? '#4ade80' : isFailed ? '#f87171' : '#4ad8ff';
  const label = status ? DepositoryStatusLabel[status] ?? status : 'Activating';
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        background: 'rgba(255,255,255,0.06)',
        border: `1px solid ${color}55`,
        borderRadius: 100,
        padding: '6px 14px',
        fontSize: '0.78rem',
        fontFamily: "'JetBrains Mono', monospace",
        letterSpacing: '0.04em',
        color,
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: color,
          boxShadow: `0 0 10px ${color}`,
        }}
      />
      {String(label).toUpperCase()}
    </span>
  );
}

function SegmentCard({ segment, isActive }) {
  const meta = segmentMeta(segment);
  return (
    <div
      className="glass"
      style={{
        padding: '24px 22px',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        opacity: isActive ? 1 : 0.55,
        position: 'relative',
      }}
    >
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: 12,
          background: meta.gradient,
          border: '1px solid rgba(255,255,255,0.12)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.45rem',
          color: meta.accent,
          marginBottom: 16,
        }}
      >
        <i className={`bi ${meta.icon}`} />
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          marginBottom: 8,
        }}
      >
        <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#fff' }}>
          {meta.label}
        </h3>
        <span
          style={{
            fontSize: '0.62rem',
            padding: '3px 10px',
            borderRadius: 100,
            fontFamily: "'JetBrains Mono', monospace",
            letterSpacing: '0.12em',
            border: '1px solid',
            borderColor: isActive ? 'rgba(74,222,128,0.35)' : 'rgba(255,255,255,0.18)',
            background: isActive ? 'rgba(74,222,128,0.12)' : 'rgba(255,255,255,0.05)',
            color: isActive ? '#6ee7a0' : '#7a7a8a',
          }}
        >
          {isActive ? 'ACTIVE' : 'NOT ENABLED'}
        </span>
      </div>
      <p style={{ margin: 0, color: '#b8b8c8', fontSize: '0.88rem', lineHeight: 1.55 }}>
        {meta.desc}
      </p>
      {isActive && (
        <div style={{ marginTop: 16 }}>
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              color: meta.accent,
              fontWeight: 600,
              fontSize: '0.85rem',
            }}
          >
            Open <i className="bi bi-arrow-right" />
          </a>
        </div>
      )}
    </div>
  );
}

function CredentialRow({ label, value, mono = true }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '14px 0',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        gap: 16,
      }}
    >
      <span
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '0.72rem',
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          color: '#7a7a8a',
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: '0.95rem',
          color: '#fff',
          fontFamily: mono ? "'JetBrains Mono', monospace" : 'inherit',
          textAlign: 'right',
          wordBreak: 'break-all',
        }}
      >
        {value || '—'}
      </span>
    </div>
  );
}

export default function TradingDashboardPage() {
  const { user, logout } = useAuth();
  const applicationId = user?.applicationId;

  const { data: application, isLoading: appLoading, isError: appError } =
    useApplication(applicationId);
  const isApproved =
    application?.statusApplication === ApplicationStatus.APPROVED;

  const { data: dpRefs = [] } = useDepositoryRefs(isApproved ? applicationId : null);
  const { data: activeSegments = [] } = useActiveSegments(
    isApproved ? applicationId : null,
  );

  useEffect(() => {
    document.body.classList.add('bo-landing-active');
    return () => document.body.classList.remove('bo-landing-active');
  }, []);

  if (!applicationId) {
    return <Navigate to="/home" replace />;
  }

  if (appLoading) {
    return (
      <div
        className="bo-landing"
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}
      >
        <div className="bo-hero-aurora" aria-hidden="true" />
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            textAlign: 'center',
            color: '#b8b8c8',
          }}
        >
          <div
            className="spinner-border"
            role="status"
            style={{ color: '#4ad8ff', width: 40, height: 40 }}
          >
            <span className="visually-hidden">Verifying access…</span>
          </div>
          <p
            style={{
              marginTop: 18,
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '0.78rem',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              color: '#7a7a8a',
            }}
          >
            Verifying access…
          </p>
        </div>
      </div>
    );
  }

  if (appError || !application) {
    return <Navigate to="/home" replace />;
  }

  if (!isApproved) {
    return <Navigate to={`/onboard/${applicationId}`} replace />;
  }

  const ref = dpRefs[0];
  const firstName = (user?.name ?? '').split(' ')[0] || user?.email?.split('@')[0] || 'there';
  const activeSet = new Set(activeSegments.map((s) => s.segment));
  const activeCount = activeSet.size;

  const handleSignOut = () => logout();

  return (
    <div className="bo-landing">
      {/* Top nav (mini) */}
      <header className="bo-navbar scrolled" style={{ background: 'rgba(0,0,0,0.55)' }}>
        <div className="container">
          <div className="bo-navbar-inner">
            <Link to="/trade" className="bo-logo" aria-label="BrokerOnBoard">
              <BrandMark size={26} />
              <span>BrokerOnBoard</span>
            </Link>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: 100,
                  padding: '6px 6px 6px 14px',
                }}
              >
                <span style={{ fontSize: '0.88rem', color: '#fff', fontWeight: 500 }}>
                  {user?.name || user?.email}
                </span>
                <span
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    background:
                      'linear-gradient(135deg, var(--accent-purple), var(--accent-magenta))',
                    color: '#fff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.78rem',
                  }}
                  aria-hidden="true"
                >
                  {(user?.name || user?.email || 'U').charAt(0).toUpperCase()}
                </span>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="btn-pill btn-pill-ghost"
                style={{ padding: '8px 18px' }}
              >
                <i className="bi bi-box-arrow-right" />
                Sign out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="bo-hero" style={{ minHeight: 'auto', padding: '160px 20px 60px' }}>
        <div className="bo-hero-aurora" aria-hidden="true" />
        <div className="bo-hero-noise" aria-hidden="true" />
        <div className="bo-hero-content" style={{ maxWidth: 820 }}>
          <span className="bo-hero-eyebrow" style={{ animationDelay: '0s' }}>
            <span className="bo-pulse" aria-hidden="true" />
            Account active · {activeCount} of {ALL_SEGMENTS.length} segments enabled
          </span>

          <h1
            className="bo-hero-headline"
            style={{ fontSize: 'clamp(2.2rem, 5vw, 3.6rem)', marginBottom: 20 }}
          >
            <span className="word" style={{ animationDelay: '.15s' }}>Welcome&nbsp;</span>
            <span className="word" style={{ animationDelay: '.21s' }}>back,&nbsp;</span>
            <span className="word" style={{ animationDelay: '.27s' }}>{firstName}.</span>
          </h1>

          <p className="bo-hero-subhead">
            Your trading account is live. Below are the segments you can trade on, and
            the credentials your back office will reference.
          </p>
        </div>
      </section>

      {/* SEGMENTS */}
      <section className="bo-section" style={{ padding: '40px 0 80px' }}>
        <div className="container">
          <div style={{ marginBottom: 36 }}>
            <span className="bo-eyebrow">What you can trade</span>
            <h2 style={{ margin: 0 }}>Your segments</h2>
          </div>

          <div className="row g-4">
            {ALL_SEGMENTS.map((s) => (
              <div key={s} className="col-lg-4 col-md-6">
                <SegmentCard segment={s} isActive={activeSet.has(s)} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ACCOUNT CREDENTIALS */}
      <section className="bo-section" style={{ padding: '0 0 100px' }}>
        <div className="container">
          <div style={{ marginBottom: 36 }}>
            <span className="bo-eyebrow">Account credentials</span>
            <h2 style={{ margin: 0 }}>Keep these handy.</h2>
            <p
              className="bo-section-sub"
              style={{ marginTop: 14, marginBottom: 0 }}
            >
              Your back office and customer support will reference these identifiers.
            </p>
          </div>

          <div className="row g-4">
            <div className="col-lg-7">
              <div className="glass" style={{ padding: '28px 32px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 14,
                    gap: 12,
                    flexWrap: 'wrap',
                  }}
                >
                  <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
                    Depository
                  </h3>
                  <StatusPill status={ref?.status} />
                </div>
                <CredentialRow label="DP ID" value={ref?.dpId} />
                <CredentialRow label="BO ID" value={ref?.boId} />
                <CredentialRow
                  label="Application ID"
                  value={applicationId}
                />
              </div>
            </div>
            <div className="col-lg-5">
              <div className="glass" style={{ padding: '28px 32px' }}>
                <h3
                  style={{
                    margin: '0 0 14px',
                    fontSize: '1.1rem',
                    fontWeight: 700,
                  }}
                >
                  Profile
                </h3>
                <CredentialRow label="Name" value={user?.name} mono={false} />
                <CredentialRow label="Email" value={user?.email} mono={false} />
                <CredentialRow label="Phone" value={user?.phone} />
                <CredentialRow label="Role" value={user?.role} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        style={{
          padding: '40px 0 32px',
          borderTop: '1px solid rgba(255,255,255,0.06)',
          textAlign: 'center',
          color: '#7a7a8a',
          fontSize: '0.82rem',
          fontFamily: "'JetBrains Mono', monospace",
          letterSpacing: '0.06em',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: -1,
            left: '30%',
            right: '30%',
            height: 1,
            background:
              'linear-gradient(90deg, transparent, var(--accent-cyan), transparent)',
            opacity: 0.6,
          }}
        />
        © 2026 BrokerOnBoard · You are signed in as {user?.email}
      </footer>
    </div>
  );
}
