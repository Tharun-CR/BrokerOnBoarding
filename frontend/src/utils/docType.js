import { KycMode } from './kycMode';

export const DocType = Object.freeze({
  PAN: 'PAN',
  AADHAAR: 'AADHAAR',
  IPV: 'IPV',
  BANK_PROOF: 'BANK_PROOF',
  INCOME_PROOF: 'INCOME_PROOF',
  POA: 'POA',
  POI: 'POI',
  AML_DOCUMENT: 'AML_DOCUMENT',
});

export const DocTypeLabel = {
  [DocType.PAN]: 'PAN Card',
  [DocType.AADHAAR]: 'Aadhaar',
  [DocType.IPV]: 'In-Person Verification',
  [DocType.BANK_PROOF]: 'Bank Proof',
  [DocType.INCOME_PROOF]: 'Income Proof',
  [DocType.POA]: 'Proof of Address',
  [DocType.POI]: 'Proof of Identity',
  [DocType.AML_DOCUMENT]: 'AML Supporting Document',
};

// VIDEO_IPV omits PAN — the recorded video replaces it.
export const RequiredDocsByMode = {
  [KycMode.EKYC]: [
    DocType.PAN,
    DocType.AADHAAR,
    DocType.BANK_PROOF,
    DocType.INCOME_PROOF,
  ],
  [KycMode.OFFLINE]: [
    DocType.PAN,
    DocType.AADHAAR,
    DocType.BANK_PROOF,
    DocType.INCOME_PROOF,
  ],
  [KycMode.VIDEO_IPV]: [
    DocType.AADHAAR,
    DocType.BANK_PROOF,
    DocType.INCOME_PROOF,
  ],
};
