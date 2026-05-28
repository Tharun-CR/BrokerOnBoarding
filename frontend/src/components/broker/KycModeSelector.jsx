import { KycMode, KycModeLabel, KycModeTat } from '../../utils/kycMode';

const MODE_META = [
  {
    mode: KycMode.EKYC,
    icon: 'bi-lightning-charge',
    description: 'Aadhaar OTP-based instant verification.',
  },
  {
    mode: KycMode.OFFLINE,
    icon: 'bi-folder2-open',
    description: 'Upload signed documents for manual review.',
  },
  {
    mode: KycMode.VIDEO_IPV,
    icon: 'bi-camera-video',
    description: 'Live in-person verification over video.',
  },
];

export default function KycModeSelector({ value, onChange, disabled }) {
  return (
    <div className="row g-3">
      {MODE_META.map(({ mode, icon, description }) => {
        const selected = value === mode;
        return (
          <div className="col-12 col-md-4" key={mode}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onChange(mode)}
              className={`card w-100 h-100 text-start border-2 ${
                selected ? 'border-primary' : 'border-light-subtle'
              }`}
              style={{ cursor: disabled ? 'not-allowed' : 'pointer' }}
            >
              <div className="card-body">
                <i className={`bi ${icon} fs-2 text-primary`} />
                <h5 className="card-title mt-2">{KycModeLabel[mode]}</h5>
                <p className="card-text text-muted small">{description}</p>
                <span className="badge bg-neutral">
                  TAT: {KycModeTat[mode]}
                </span>
              </div>
            </button>
          </div>
        );
      })}
    </div>
  );
}
