import { useOutletContext } from 'react-router-dom';

import { useAgreements } from '../../hooks/useAgreements';
import AgreementCard from '../../components/legal/AgreementCard';

export default function AgreementsTab() {
  const { application } = useOutletContext();
  const { data: list = [], isLoading } = useAgreements(application.applicationId);

  if (isLoading) {
    return (
      <div className="text-center py-4">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  if (list.length === 0) {
    return (
      <div className="alert alert-secondary">
        No agreements created yet for this application.
      </div>
    );
  }

  return (
    <div className="row g-3">
      {list.map((a) => (
        <div key={a.agreementId} className="col-md-6">
          <AgreementCard agreement={a} readOnly />
        </div>
      ))}
    </div>
  );
}
