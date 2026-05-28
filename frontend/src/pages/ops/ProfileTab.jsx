import { useOutletContext } from 'react-router-dom';

import { useProfile } from '../../hooks/useProfile';

const Field = ({ label, value }) => (
  <>
    <dt className="col-sm-4 text-body-secondary">{label}</dt>
    <dd className="col-sm-8">{value ?? '—'}</dd>
  </>
);

export default function ProfileTab() {
  const { application } = useOutletContext();
  const { data, isLoading, isError } = useProfile(application.applicationId);

  if (isLoading) {
    return (
      <div className="text-center py-4">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="alert alert-secondary">
        No profile saved yet for this application.
      </div>
    );
  }

  const inv = data.investorProfile ?? {};
  const fatca = data.fatca ?? {};
  const bank = data.bankLink ?? {};
  const nominees = data.nominees ?? [];

  return (
    <div className="row g-3">
      <div className="col-md-6">
        <div className="bo-upload-card">
          <h3 className="bo-upload-card-title">Investor</h3>
          <dl className="row mb-0">
            <Field label="DOB" value={inv.dob} />
            <Field label="Gender" value={inv.gender} />
            <Field label="Marital" value={inv.maritalStatus} />
            <Field label="Occupation" value={inv.occupation} />
            <Field label="Income" value={inv.annualIncomeBand} />
            <Field label="Resident" value={inv.residentialStatus} />
            <Field
              label="PEP"
              value={inv.politicallyExposed ? 'Yes' : 'No'}
            />
          </dl>
        </div>
      </div>
      <div className="col-md-6">
        <div className="bo-upload-card">
          <h3 className="bo-upload-card-title">Bank link</h3>
          <dl className="row mb-0">
            <Field label="Account" value={bank.accountNumberMasked} />
            <Field label="IFSC" value={bank.ifscIban} />
            <Field label="Method" value={bank.verificationMethod} />
            <Field label="Status" value={bank.verificationStatus} />
          </dl>
        </div>
        <div className="bo-upload-card mt-3">
          <h3 className="bo-upload-card-title">FATCA</h3>
          <dl className="row mb-0">
            <Field label="Tax JSON" value={fatca.taxResidencyJSON} />
            <Field label="TIN JSON" value={fatca.tiNsJSON} />
          </dl>
        </div>
      </div>
      <div className="col-12">
        <div className="bo-upload-card">
          <h3 className="bo-upload-card-title">Nominees</h3>
          {nominees.length === 0 ? (
            <p className="bo-upload-card-desc mb-0">No nominees recorded.</p>
          ) : (
            <table className="table table-sm align-middle mb-0">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Relationship</th>
                  <th>Share %</th>
                  <th>Guardian</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {nominees.map((n) => (
                  <tr key={n.nomineeId ?? n.name}>
                    <td>{n.name}</td>
                    <td>{n.relationship}</td>
                    <td>{n.sharePct}</td>
                    <td>{n.guardianName ?? '—'}</td>
                    <td>{n.status ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
