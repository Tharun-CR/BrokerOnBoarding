import {
  MatchResult,
  MatchResultBadgeClass,
  MatchResultLabel,
} from '../../utils/matchResult';

export default function AddressMatchBadge({ result }) {
  const safe = result ?? MatchResult.NO_MATCH;
  const cls = MatchResultBadgeClass[safe] ?? 'bg-neutral';
  const label = MatchResultLabel[safe] ?? safe;
  return <span className={`badge ${cls}`}>{label}</span>;
}
