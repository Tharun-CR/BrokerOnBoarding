// Values match the Java enum names (Spring/Jackson serialize enums as name()).
export const KycMode = Object.freeze({
  EKYC: 'E_KYC',
  OFFLINE: 'OFFLINE',
  VIDEO_IPV: 'VIDEO_IPV',
});

export const KycModeLabel = {
  [KycMode.EKYC]: 'eKYC',
  [KycMode.OFFLINE]: 'Offline',
  [KycMode.VIDEO_IPV]: 'Video IPV',
};

export const KycModeTat = {
  [KycMode.EKYC]: '1 business day',
  [KycMode.OFFLINE]: '3–5 business days',
  [KycMode.VIDEO_IPV]: '2 business days',
};

export const KycModeBadgeClass = {
  [KycMode.EKYC]: 'bg-info-subtle',
  [KycMode.OFFLINE]: 'bg-neutral',
  [KycMode.VIDEO_IPV]: 'bg-primary-subtle',
};

export const KycModeDescription = {
  [KycMode.EKYC]:
    'Fully online. Upload PAN, Aadhaar, bank statement, and income proof. Verified within 1 business day. Recommended.',
  [KycMode.VIDEO_IPV]:
    "Verify identity via a short video instead of PAN. Best if you don't have a PAN handy. Verified within 2 business days.",
  [KycMode.OFFLINE]:
    'An agent will collect documents in person. Verified within 3–5 business days. Choose if you prefer not to upload documents online.',
};

// Defensive — accepts any reasonable variant and maps to the canonical wire value.
export const normalizeKycMode = (raw) => {
  if (!raw || typeof raw !== 'string') return null;
  const stripped = raw.replace(/[\s_-]/g, '').toLowerCase();
  if (stripped === 'ekyc') return KycMode.EKYC;
  if (stripped === 'offline') return KycMode.OFFLINE;
  if (stripped === 'videoipv' || stripped === 'video' || stripped === 'ipv') {
    return KycMode.VIDEO_IPV;
  }
  return null;
};

export const requiresOcr = (mode) => mode !== KycMode.OFFLINE;
export const requiresAddressCheck = (mode) => mode !== KycMode.OFFLINE;
export const requiresVideoIpv = (mode) => mode === KycMode.VIDEO_IPV;
export const videoIpvAllowed = (mode) => mode !== KycMode.OFFLINE;
