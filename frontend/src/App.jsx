import { Link, Route, Routes } from 'react-router-dom';

import ProtectedRoute from './components/auth/ProtectedRoute';
import RoleGuard from './components/auth/RoleGuard';
import DashboardLayout from './components/layout/DashboardLayout';
import LandingPage from './pages/public/LandingPage';
import TradingDashboardPage from './pages/applicant/TradingDashboardPage';
import { useAuth } from './context/AuthContext';
import { Role } from './utils/role';

import authRoutes from './routes/authRoutes';
import publicRoutes from './routes/publicRoutes';
import kycRoutes from './routes/kycRoutes';
import applicantRoutes from './routes/applicantRoutes';
import intakeRoutes from './routes/intakeRoutes';
import opsExtraRoutes from './routes/opsExtraRoutes';
import complianceRoutes from './routes/complianceRoutes';
import adminRoutes from './routes/adminRoutes';

const homeCardsForRole = (role, applicationId) => {
  switch (role) {
    case Role.APPLICANT:
    case Role.AGENT:
      if (!applicationId) return [];
      return [
        {
          to: `/onboard/${applicationId}`,
          icon: 'bi-arrow-right-circle',
          title: 'Continue your application',
          desc: 'Pick up exactly where you left off — we will guide you through each step.',
        },
        {
          to: `/onboard/${applicationId}/status`,
          icon: 'bi-clipboard-check',
          title: 'Track status',
          desc: 'Live application status and any messages from our review team.',
        },
      ];
    case Role.OPS:
      return [
        {
          to: '/ops/applications',
          icon: 'bi-folder',
          title: 'Applications',
          desc: 'Browse the queue, drill into any application 360°.',
        },
        {
          to: '/ops/kyc/queue',
          icon: 'bi-inbox',
          title: 'KYC queue',
          desc: 'Pending KYC records waiting for verification.',
        },
        {
          to: '/ops/review-tasks',
          icon: 'bi-list-task',
          title: 'My review tasks',
          desc: 'Tasks assigned to you across all applications.',
        },
      ];
    case Role.COMPLIANCE:
      return [
        {
          to: '/compliance/aml',
          icon: 'bi-shield-exclamation',
          title: 'AML escalations',
          desc: 'Review and decide on flagged applications.',
        },
        {
          to: '/compliance/applications',
          icon: 'bi-folder',
          title: 'Applications',
          desc: 'Make final approval / rejection / query decisions.',
        },
        {
          to: '/compliance/kyc/queue',
          icon: 'bi-shield-shaded',
          title: 'KYC decisions',
          desc: 'Pick an application from the queue and finalise the KYC decision.',
        },
      ];
    case Role.ADMIN:
      return [
        {
          to: '/admin',
          icon: 'bi-speedometer2',
          title: 'Dashboard',
          desc: 'Pipeline counts and AML severity at a glance.',
        },
        {
          to: '/admin/applications',
          icon: 'bi-folder',
          title: 'All applications',
          desc: 'Filter across statuses and applicant types.',
        },
        {
          to: '/admin/users',
          icon: 'bi-people',
          title: 'Users',
          desc: 'Create operator, compliance, and admin accounts.',
        },
        {
          to: '/admin/reports',
          icon: 'bi-bar-chart',
          title: 'Reports',
          desc: 'Pipeline distribution by status.',
        },
      ];
    default:
      return [];
  }
};

function HeroPill({ role }) {
  if (role === Role.APPLICANT) {
    return (
      <span className="bo-hero-pill">
        <i className="bi bi-shield-check" />
        Bank-Grade Security
      </span>
    );
  }
  return (
    <span
      className="bo-hero-pill"
      style={{
        background: 'var(--bo-brand-subtle)',
        color: 'var(--bo-brand-text)',
      }}
    >
      <i className="bi bi-stars" />
      Welcome back
    </span>
  );
}

function HomeContent() {
  const { user, logout } = useAuth();
  const role = user?.role;
  const cards = homeCardsForRole(role, user?.applicationId);
  const firstName = (user?.name ?? '').split(' ')[0] || user?.email;
  const missingApp =
    (role === Role.APPLICANT || role === Role.AGENT) && !user?.applicationId;

  return (
    <>
      <HeroPill role={role} />
      <h1 className="bo-hero-title">
        {role === Role.APPLICANT ? 'Open your account' : `Hi, ${firstName}`}
      </h1>
      <p className="bo-hero-subtitle">
        {role === Role.APPLICANT
          ? 'Complete a few quick steps to verify your identity and start trading. Your progress is saved automatically.'
          : 'Pick a workflow below or jump in via the sidebar. The notification bell will alert you when something needs your attention.'}
      </p>

      {missingApp ? (
        <div className="bo-upload-card">
          <h3 className="bo-upload-card-title">No application on file yet</h3>
          <p className="bo-upload-card-desc">
            We couldn&apos;t find an active application for {user?.email}. This
            usually happens for accounts created before auto-prospect was
            enabled. Sign out and back in to refresh your session — the
            backend will create one for you on the next login.
          </p>
          <button
            type="button"
            className="bo-btn-dark"
            onClick={logout}
          >
            <i className="bi bi-box-arrow-left me-1" />
            Sign out and re-authenticate
          </button>
        </div>
      ) : cards.length === 0 ? (
        <div className="bo-upload-card">
          <h3 className="bo-upload-card-title">No workflows wired up yet</h3>
          <p className="bo-upload-card-desc">
            The {role} role doesn&apos;t have any front-end workflows configured.
            Wait for the next module ship, or sign in with a different role.
          </p>
        </div>
      ) : (
        <div className="row g-3">
          {cards.map((card) => (
            <div key={card.to} className="col-12 col-md-6 col-xl-4">
              <Link
                to={card.to}
                className="bo-stat-card d-block text-decoration-none h-100"
              >
                <div
                  className="bo-dropzone-icon"
                  style={{ width: 44, height: 44, marginBottom: '0.875rem' }}
                >
                  <i className={`bi ${card.icon}`} />
                </div>
                <div
                  className="bo-stat-value"
                  style={{ fontSize: '1.0625rem', marginBottom: '0.25rem' }}
                >
                  {card.title}
                </div>
                <p
                  className="bo-stat-label"
                  style={{
                    textTransform: 'none',
                    letterSpacing: 0,
                    fontSize: '0.875rem',
                    fontWeight: 400,
                    marginBottom: 0,
                  }}
                >
                  {card.desc}
                </p>
              </Link>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function Home() {
  return (
    <DashboardLayout crumbs={['Home']}>
      <HomeContent />
    </DashboardLayout>
  );
}

function NotFound() {
  return (
    <div className="bo-applicant-shell" style={{ gridTemplateColumns: '1fr' }}>
      <div className="bo-applicant-main">
        <main className="bo-applicant-content d-flex flex-column align-items-center justify-content-center text-center">
          <div
            className="bo-dropzone-icon"
            style={{ width: 64, height: 64, marginBottom: '1rem' }}
          >
            <i className="bi bi-compass" style={{ fontSize: '1.75rem' }} />
          </div>
          <h1 className="bo-hero-title">404 — Not found</h1>
          <p className="bo-hero-subtitle mx-auto">
            That page doesn&apos;t exist. Try heading back home.
          </p>
          <Link to="/" className="bo-btn-dark">
            <i className="bi bi-house" />
            Home
          </Link>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      {authRoutes()}
      {publicRoutes()}
      <Route element={<ProtectedRoute />}>
        <Route path="/home" element={<Home />} />
        <Route element={<RoleGuard roles={['APPLICANT', 'AGENT']} />}>
          <Route path="/trade" element={<TradingDashboardPage />} />
        </Route>
        {kycRoutes()}
        {applicantRoutes()}
        {intakeRoutes()}
        {opsExtraRoutes()}
        {complianceRoutes()}
        {adminRoutes()}
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
