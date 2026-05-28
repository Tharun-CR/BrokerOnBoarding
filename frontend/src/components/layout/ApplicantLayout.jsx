import { Outlet, useLocation, useParams } from 'react-router-dom';

import { stepFromPath } from '../../utils/applicantSteps';
import ApplicantSidebar from './ApplicantSidebar';
import ApplicantHeader from './ApplicantHeader';
import WizardHeader from '../applicant/WizardHeader';

export default function ApplicantLayout() {
  const location = useLocation();
  const { applicationId } = useParams();
  const { crumb } = stepFromPath(location.pathname);

  return (
    <div className="bo-applicant-shell">
      <ApplicantSidebar applicationId={applicationId} />
      <div className="bo-applicant-main">
        <ApplicantHeader crumbs={['Onboarding', crumb]} />
        <main className="bo-applicant-content">
          <WizardHeader />
          <Outlet />
        </main>
      </div>
      <button
        type="button"
        className="bo-help-fab"
        aria-label="Get help"
        title="Help"
      >
        <i className="bi bi-question-lg" />
      </button>
    </div>
  );
}
