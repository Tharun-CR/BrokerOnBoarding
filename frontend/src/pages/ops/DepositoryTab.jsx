import { useOutletContext } from 'react-router-dom';

import { useDepositoryRefs } from '../../hooks/useDepository';
import DepositoryRefCard from '../../components/depository/DepositoryRefCard';

export default function DepositoryTab() {
  const { application } = useOutletContext();
  const appId = application.applicationId;
  const { data: list = [], isLoading } = useDepositoryRefs(appId);

  return (
    <div>
      <h3 className="bo-upload-card-title mb-3">Depository references</h3>
      {isLoading ? (
        <div className="text-center py-4">
          <div className="spinner-border text-primary" />
        </div>
      ) : list.length === 0 ? (
        <div className="alert alert-secondary">
          No depository references yet.
        </div>
      ) : (
        <div className="row g-3">
          {list.map((dp) => (
            <div key={dp.dpRefId} className="col-md-6">
              <DepositoryRefCard ref={dp} terminal />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
