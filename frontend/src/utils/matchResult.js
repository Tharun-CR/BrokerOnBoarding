export const MatchResult = Object.freeze({
  EXACT: 'EXACT',
  PARTIAL: 'PARTIAL',
  NO_MATCH: 'NO_MATCH',
});

export const MatchResultBadgeClass = {
  [MatchResult.EXACT]: 'bg-success-subtle',
  [MatchResult.PARTIAL]: 'bg-warning-subtle',
  [MatchResult.NO_MATCH]: 'bg-danger-subtle',
};

export const MatchResultLabel = {
  [MatchResult.EXACT]: 'Exact match',
  [MatchResult.PARTIAL]: 'Partial match',
  [MatchResult.NO_MATCH]: 'No match',
};
