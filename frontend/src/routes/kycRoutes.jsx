import { Route } from 'react-router-dom';

import RoleGuard from '../components/auth/RoleGuard';
import ApplicantLayout from '../components/layout/ApplicantLayout';
import OpsLayout from '../components/layout/OpsLayout';

import KycInitPage from '../pages/applicant/KycInitPage';
import DocumentUploadPage from '../pages/applicant/DocumentUploadPage';
import VideoIPVPage from '../pages/applicant/VideoIPVPage';
import KycStatusPage from '../pages/applicant/KycStatusPage';

import KycQueuePage from '../pages/ops/KycQueuePage';
import DocumentReviewPage from '../pages/ops/DocumentReviewPage';
import AddressCheckPage from '../pages/ops/AddressCheckPage';

import KycDecisionPage from '../pages/compliance/KycDecisionPage';

// Returns the JSX subtree to be spread inside <Routes> in App.jsx.
export default function kycRoutes() {
  return (
    <>
      <Route
        path="/kyc/:applicationId"
        element={<RoleGuard roles={['APPLICANT', 'AGENT']} />}
      >
        <Route element={<ApplicantLayout />}>
          <Route path="init" element={<KycInitPage />} />
          <Route path="documents" element={<DocumentUploadPage />} />
          <Route path="video-ipv" element={<VideoIPVPage />} />
          <Route path="status" element={<KycStatusPage />} />
        </Route>
      </Route>

      <Route path="/ops/kyc" element={<RoleGuard roles={['OPS']} />}>
        <Route element={<OpsLayout />}>
          <Route path="queue" element={<KycQueuePage />} />
          <Route path=":applicationId/review" element={<DocumentReviewPage />} />
          <Route path=":applicationId/address" element={<AddressCheckPage />} />
        </Route>
      </Route>

      <Route
        path="/compliance/kyc"
        element={<RoleGuard roles={['COMPLIANCE']} />}
      >
        <Route element={<OpsLayout />}>
          <Route
            path="queue"
            element={
              <KycQueuePage
                title="KYC decisions queue"
                subtitle="Pick an application to review and finalise the KYC decision."
                rowTarget={(id) => `/compliance/kyc/${id}`}
                actionLabel="Decide"
              />
            }
          />
        </Route>
        <Route path=":applicationId" element={<KycDecisionPage />} />
      </Route>
    </>
  );
}
