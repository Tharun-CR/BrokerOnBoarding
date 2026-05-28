import { useState } from 'react';

import {
  useAllApplications,
  useApplicationsByStatus,
  useApplicationsQuery,
} from '../../hooks/useApplications';
import ApplicationCard from '../../components/intake/ApplicationCard';
import ApplicationFilters from '../../components/intake/ApplicationFilters';

export default function ApplicationListPage({ basePath = '/ops/applications' }) {
  const [status, setStatus] = useState(null);
  const [applicantType, setApplicantType] = useState(null);

  const useCombined = !!status && !!applicantType;
  const useStatusOnly = !!status && !applicantType;
  const useTypeOnly = !status && !!applicantType;

  const all = useAllApplications();
  const byStatus = useApplicationsByStatus(useStatusOnly ? status : null);
  const combined = useApplicationsQuery({
    applicantType: useCombined ? applicantType : null,
    statusApplication: useCombined ? status : null,
  });

  let query;
  if (useCombined) {
    query = combined;
  } else if (useStatusOnly) {
    query = byStatus;
  } else {
    query = all;
  }

  let apps = Array.isArray(query.data) ? query.data : [];
  // client-side filter when only applicantType is set (no status endpoint for type alone)
  if (useTypeOnly) {
    apps = apps.filter((a) => a.applicantType === applicantType);
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-end mb-3 flex-wrap gap-3">
        <div>
          <h2 className="bo-hero-title" style={{ fontSize: '1.5rem' }}>
            Applications
          </h2>
          <p className="bo-hero-subtitle mb-0" style={{ fontSize: '0.95rem' }}>
            Browse and act on applications by status and applicant type.
          </p>
        </div>
        <ApplicationFilters
          status={status}
          onStatusChange={setStatus}
          applicantType={applicantType}
          onApplicantTypeChange={setApplicantType}
        />
      </div>

      {query.isLoading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" />
        </div>
      ) : query.isError ? (
        <div className="alert alert-danger">Failed to load applications.</div>
      ) : apps.length === 0 ? (
        <div className="bo-upload-card text-center">
          <i className="bi bi-inbox fs-1 text-body-secondary" />
          <h3 className="bo-upload-card-title">No applications</h3>
          <p className="bo-upload-card-desc">
            Nothing matches the current filters.
          </p>
        </div>
      ) : (
        <div className="row g-3">
          {apps.map((app) => (
            <div key={app.applicationId} className="col-12 col-md-6 col-xl-4">
              <ApplicationCard app={app} basePath={basePath} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
