import { Route } from 'react-router-dom';

import RoleGuard from '../components/auth/RoleGuard';
import ApplicantLayout from '../components/layout/ApplicantLayout';

import ApplicantResumePage from '../pages/applicant/ApplicantResumePage';
import ProfileFormPage from '../pages/applicant/ProfileFormPage';
import RiskQuestionnairePage from '../pages/applicant/RiskQuestionnairePage';
import AgreementsPage from '../pages/applicant/AgreementsPage';
import SubmitApplicationPage from '../pages/applicant/SubmitApplicationPage';
import ApplicationStatusPage from '../pages/applicant/ApplicationStatusPage';
import ActivatedPage from '../pages/applicant/ActivatedPage';

export default function applicantRoutes() {
  return (
    <Route
      path="/onboard/:applicationId"
      element={<RoleGuard roles={['APPLICANT', 'AGENT']} />}
    >
      <Route element={<ApplicantLayout />}>
        <Route index element={<ApplicantResumePage />} />
        <Route path="profile" element={<ProfileFormPage />} />
        <Route path="risk" element={<RiskQuestionnairePage />} />
        <Route path="agreements" element={<AgreementsPage />} />
        <Route path="submit" element={<SubmitApplicationPage />} />
        <Route path="status" element={<ApplicationStatusPage />} />
        <Route path="activated" element={<ActivatedPage />} />
      </Route>
    </Route>
  );
}
