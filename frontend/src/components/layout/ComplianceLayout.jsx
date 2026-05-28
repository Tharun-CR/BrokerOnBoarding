import { Outlet, useLocation } from 'react-router-dom';

import DashboardLayout from './DashboardLayout';

const CRUMBS_BY_PATH = (pathname) => {
  if (pathname.startsWith('/compliance/aml/new')) return ['Compliance', 'AML', 'New'];
  if (pathname.startsWith('/compliance/aml')) return ['Compliance', 'AML'];
  if (pathname.startsWith('/compliance/applications'))
    return ['Compliance', 'Applications'];
  return ['Compliance'];
};

export default function ComplianceLayout() {
  const { pathname } = useLocation();
  return (
    <DashboardLayout crumbs={CRUMBS_BY_PATH(pathname)}>
      <Outlet />
    </DashboardLayout>
  );
}
