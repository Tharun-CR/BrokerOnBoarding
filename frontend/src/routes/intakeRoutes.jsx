import { Route } from 'react-router-dom';

import RoleGuard from '../components/auth/RoleGuard';
import OpsLayout from '../components/layout/OpsLayout';
import AdminLayout from '../components/layout/AdminLayout';

import ApplicationListPage from '../pages/ops/ApplicationListPage';
import ApplicationDetailPage from '../pages/ops/ApplicationDetailPage';
import ApplicationOverviewTab from '../pages/ops/ApplicationOverviewTab';
import KycTab from '../pages/ops/KycTab';
import DocumentsTab from '../pages/ops/DocumentsTab';
import ProfileTab from '../pages/ops/ProfileTab';
import RiskTab from '../pages/ops/RiskTab';
import AgreementsTab from '../pages/ops/AgreementsTab';
import AmlTab from '../pages/ops/AmlTab';
import ApprovalsTab from '../pages/ops/ApprovalsTab';
import DepositoryTab from '../pages/ops/DepositoryTab';
import SegmentActivationTab from '../pages/ops/SegmentActivationTab';

const detailChildren = (
  <>
    <Route index element={<ApplicationOverviewTab />} />
    <Route path="kyc" element={<KycTab />} />
    <Route path="documents" element={<DocumentsTab />} />
    <Route path="profile" element={<ProfileTab />} />
    <Route path="risk" element={<RiskTab />} />
    <Route path="agreements" element={<AgreementsTab />} />
    <Route path="aml" element={<AmlTab />} />
    <Route path="approvals" element={<ApprovalsTab />} />
    <Route path="depository" element={<DepositoryTab />} />
    <Route path="activation" element={<SegmentActivationTab />} />
  </>
);

export default function intakeRoutes() {
  return (
    <>
      <Route
        path="/ops/applications"
        element={<RoleGuard roles={['OPS', 'ADMIN']} />}
      >
        <Route element={<OpsLayout />}>
          <Route index element={<ApplicationListPage basePath="/ops/applications" />} />
          <Route
            path=":applicationId"
            element={
              <ApplicationDetailPage
                basePath="/ops/applications"
                viewerRole="OPS"
              />
            }
          >
            {detailChildren}
          </Route>
        </Route>
      </Route>

      <Route
        path="/admin/applications"
        element={<RoleGuard roles={['ADMIN']} />}
      >
        <Route element={<AdminLayout />}>
          <Route index element={<ApplicationListPage basePath="/admin/applications" />} />
          <Route
            path=":applicationId"
            element={
              <ApplicationDetailPage
                basePath="/admin/applications"
                viewerRole="ADMIN"
              />
            }
          >
            {detailChildren}
          </Route>
        </Route>
      </Route>
    </>
  );
}
