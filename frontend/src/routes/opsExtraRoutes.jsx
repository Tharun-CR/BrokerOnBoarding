import { Route } from 'react-router-dom';

import RoleGuard from '../components/auth/RoleGuard';
import OpsLayout from '../components/layout/OpsLayout';

import ReviewTasksPage from '../pages/ops/ReviewTasksPage';

export default function opsExtraRoutes() {
  return (
    <Route path="/ops" element={<RoleGuard roles={['OPS', 'ADMIN']} />}>
      <Route element={<OpsLayout />}>
        <Route path="review-tasks" element={<ReviewTasksPage />} />
      </Route>
    </Route>
  );
}
