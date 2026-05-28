import { Route } from 'react-router-dom';

import RoleGuard from '../components/auth/RoleGuard';
import ComplianceLayout from '../components/layout/ComplianceLayout';

import AmlQueuePage from '../pages/compliance/AmlQueuePage';
import AmlDetailPage from '../pages/compliance/AmlDetailPage';
import AmlNewPage from '../pages/compliance/AmlNewPage';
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

export default function complianceRoutes() {
  return (
    <Route
      path="/compliance"
      element={<RoleGuard roles={['COMPLIANCE', 'ADMIN']} />}
    >
      <Route element={<ComplianceLayout />}>
        <Route path="aml" element={<AmlQueuePage />} />
        <Route path="aml/new" element={<AmlNewPage />} />
        <Route path="aml/:id" element={<AmlDetailPage />} />
        <Route
          path="applications"
          element={<ApplicationListPage basePath="/compliance/applications" />}
        />
        <Route
          path="applications/:applicationId"
          element={
            <ApplicationDetailPage
              basePath="/compliance/applications"
              viewerRole="COMPLIANCE"
            />
          }
        >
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
        </Route>
      </Route>
    </Route>
  );
}
