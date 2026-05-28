import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import {
  useAgreements,
  useCreateAgreement,
  useSetConsent,
  useUpdateESign,
} from '../../hooks/useAgreements';
import AgreementCard from '../../components/legal/AgreementCard';
import { AgreementType, ESignStatus, YesNo } from '../../utils/legal';

const REQUIRED_TYPES = [
  { type: AgreementType.AccountTnC, version: '1.0' },
  { type: AgreementType.RightsAndObligations, version: '1.0' },
  { type: AgreementType.RiskDisclosure, version: '1.0' },
];

export default function AgreementsPage() {
  const navigate = useNavigate();
  const { applicationId } = useParams();
  const { data: list = [], isLoading } = useAgreements(applicationId);

  const create = useCreateAgreement(applicationId);
  const setConsentMut = useSetConsent(applicationId);
  const eSignMut = useUpdateESign(applicationId);

  // Auto-create the required agreements on first visit if none exist.
  useEffect(() => {
    if (isLoading || list.length > 0) return;
    REQUIRED_TYPES.forEach(({ type, version }) =>
      create.mutate({ agreementType: type, version }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading]);

  const allSigned =
    list.length >= REQUIRED_TYPES.length &&
    list.every((a) => a.eSignStatus === ESignStatus.Completed);

  return (
    <div className="vstack gap-3">
      <div>
        <h2 className="bo-hero-title" style={{ fontSize: '1.4rem' }}>
          Legal agreements
        </h2>
        <p className="bo-hero-subtitle mb-0" style={{ fontSize: '0.95rem' }}>
          Review each document, give consent, and complete e-sign.
        </p>
      </div>

      {isLoading ? (
        <div className="spinner-border text-primary align-self-center" />
      ) : (
        <div className="row g-3">
          {list.map((a) => (
            <div key={a.agreementId} className="col-md-6">
              <AgreementCard
                agreement={a}
                isPending={setConsentMut.isPending || eSignMut.isPending}
                onConsent={(agreement) =>
                  setConsentMut.mutate({
                    agreementId: agreement.agreementId,
                    consentFlag: YesNo.Yes,
                    consentDate: new Date().toISOString().slice(0, 10),
                  })
                }
                onESign={(agreement) =>
                  eSignMut.mutate({
                    agreementId: agreement.agreementId,
                    eSignStatus: ESignStatus.Completed,
                    eSignRef: `MOCK-${agreement.agreementId.slice(0, 8)}`,
                  })
                }
              />
            </div>
          ))}
        </div>
      )}

      <div className="d-flex justify-content-end">
        <button
          type="button"
          className="bo-btn-dark"
          disabled={!allSigned}
          onClick={() => navigate(`/onboard/${applicationId}/submit`)}
        >
          Continue to submit
          <i className="bi bi-arrow-right" />
        </button>
      </div>
    </div>
  );
}
