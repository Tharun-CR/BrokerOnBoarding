import { Outlet, useLocation } from 'react-router-dom';

import DashboardLayout from './DashboardLayout';

const CRUMBS_BY_PATH = (pathname) => {
  if (pathname.endsWith('/queue')) return ['Ops', 'KYC queue'];
  if (pathname.endsWith('/review')) return ['Ops', 'KYC queue', 'Review'];
  if (pathname.endsWith('/address')) return ['Ops', 'KYC queue', 'Address check'];
  return ['Ops', 'KYC'];
};

export default function OpsLayout() {
  const { pathname } = useLocation();
  return (
    <DashboardLayout crumbs={CRUMBS_BY_PATH(pathname)}>
      <Outlet />
    </DashboardLayout>
  );
}
