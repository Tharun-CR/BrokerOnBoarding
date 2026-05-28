export const ApplicantType = Object.freeze({
  INDIVIDUAL: 'INDIVIDUAL',
  MINOR: 'MINOR',
  NRI: 'NRI',
  HUF: 'HUF',
  CORPORATE: 'CORPORATE',
});

export const ApplicantTypeLabel = {
  [ApplicantType.INDIVIDUAL]: 'Individual',
  [ApplicantType.MINOR]: 'Minor',
  [ApplicantType.NRI]: 'NRI',
  [ApplicantType.HUF]: 'HUF',
  [ApplicantType.CORPORATE]: 'Corporate',
};

export const normalizeApplicantType = (raw) => {
  if (!raw || typeof raw !== 'string') return null;
  const upper = raw.toUpperCase();
  return ApplicantType[upper] ?? null;
};
