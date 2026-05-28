import ThemeToggle from '../common/ThemeToggle';
import NotificationBell from '../notifications/NotificationBell';
import DashboardSidebar from './DashboardSidebar';

export default function DashboardLayout({ crumbs = ['Dashboard'], children }) {
  return (
    <div className="bo-applicant-shell">
      <DashboardSidebar />
      <div className="bo-applicant-main">
        <header className="bo-applicant-header">
          <nav className="bo-breadcrumb">
            {crumbs.map((c, i) => {
              const isLast = i === crumbs.length - 1;
              return (
                <span key={`${c}-${i}`} className="d-inline-flex align-items-center gap-2">
                  <span className={isLast ? 'bo-breadcrumb-current' : ''}>{c}</span>
                  {!isLast && <i className="bi bi-chevron-right bo-breadcrumb-sep" />}
                </span>
              );
            })}
          </nav>
          <div className="bo-header-actions">
            <ThemeToggle />
            <button
              type="button"
              className="bo-icon-btn"
              aria-label="Help"
              title="Help"
            >
              <i className="bi bi-question-circle" />
            </button>
            <NotificationBell />
          </div>
        </header>
        <main className="bo-applicant-content">{children}</main>
      </div>
    </div>
  );
}
