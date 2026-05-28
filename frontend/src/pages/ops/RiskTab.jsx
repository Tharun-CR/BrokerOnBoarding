import { useOutletContext } from 'react-router-dom';

import { useProductPermissions, useRiskProfile } from '../../hooks/useRisk';
import RiskClassBadge from '../../components/risk/RiskClassBadge';
import ProductPermissionList from '../../components/risk/ProductPermissionList';

export default function RiskTab() {
  const { application } = useOutletContext();
  const profile = useRiskProfile(application.applicationId);
  const perms = useProductPermissions(application.applicationId);

  return (
    <div className="row g-3">
      <div className="col-md-5">
        <div className="bo-upload-card">
          <h3 className="bo-upload-card-title">Risk profile</h3>
          {profile.isLoading ? (
            <div className="spinner-border text-primary" />
          ) : !profile.data ? (
            <p className="bo-upload-card-desc mb-0">Not assessed yet.</p>
          ) : (
            <dl className="row mb-0">
              <dt className="col-5 text-body-secondary">Score</dt>
              <dd className="col-7">{profile.data.score ?? '—'}</dd>
              <dt className="col-5 text-body-secondary">Risk class</dt>
              <dd className="col-7">
                <RiskClassBadge riskClass={profile.data.riskClass} />
              </dd>
              <dt className="col-5 text-body-secondary">Assessed</dt>
              <dd className="col-7">{profile.data.assessedDate ?? '—'}</dd>
            </dl>
          )}
        </div>
      </div>
      <div className="col-md-7">
        <div className="bo-upload-card">
          <h3 className="bo-upload-card-title">Product permissions</h3>
          {perms.isLoading ? (
            <div className="spinner-border text-primary" />
          ) : (
            <ProductPermissionList permissions={perms.data ?? []} />
          )}
        </div>
      </div>
    </div>
  );
}
