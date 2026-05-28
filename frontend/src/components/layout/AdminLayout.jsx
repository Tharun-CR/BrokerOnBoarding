import { Outlet, useLocation } from 'react-router-dom';

import DashboardLayout from './DashboardLayout';

const CRUMBS_BY_PATH = (pathname) => {
  if (pathname.startsWith('/admin/users')) return ['Admin', 'Users'];
  if (pathname.startsWith('/admin/reports')) return ['Admin', 'Reports'];
  if (pathname.startsWith('/admin/audit-logs')) return ['Admin', 'Audit logs'];
  if (pathname.startsWith('/admin/audit')) return ['Admin', 'Audit'];
  if (pathname.startsWith('/admin/applications')) return ['Admin', 'Applications'];
  return ['Admin'];
};

export default function AdminLayout() {
  const { pathname } = useLocation();
  return (
    <DashboardLayout crumbs={CRUMBS_BY_PATH(pathname)}>
      <Outlet />
    </DashboardLayout>
  );
}
