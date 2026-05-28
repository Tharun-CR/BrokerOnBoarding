import { Route } from 'react-router-dom';

import RoleGuard from '../components/auth/RoleGuard';
import AdminLayout from '../components/layout/AdminLayout';

import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminUsersPage from '../pages/admin/AdminUsersPage';
import AdminReportsPage from '../pages/admin/AdminReportsPage';
import AdminAuditPage from '../pages/admin/AdminAuditPage';
import AdminAuditLogsPage from '../pages/admin/AdminAuditLogsPage';

export default function adminRoutes() {
  return (
    <Route path="/admin" element={<RoleGuard roles={['ADMIN']} />}>
      <Route element={<AdminLayout />}>
        <Route index element={<AdminDashboardPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="reports" element={<AdminReportsPage />} />
        <Route path="audit" element={<AdminAuditPage />} />
        <Route path="audit-logs" element={<AdminAuditLogsPage />} />
      </Route>
    </Route>
  );
}
