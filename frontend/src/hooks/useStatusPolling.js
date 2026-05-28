import { useQuery } from '@tanstack/react-query';

// Reusable polling wrapper around useQuery. Drop-in for any list query whose
// items transition from an in-flight state to a terminal one via a backend
// async — e.g. DepositoryRef PENDING -> MAPPED, BackOfficeExport GENERATED ->
// POSTED. Stops polling as soon as no item is in-flight, or after `capMs`
// (default 30s) since the query started, whichever comes first. The TanStack
// Query interval is automatically cleared when the component unmounts, so we
// don't have to manage timers by hand.
//
// Usage:
//   useStatusPolling({
//     queryKey: ['depository', applicationId],
//     queryFn: () => getDepositoryRefsByApplication(applicationId),
//     enabled: !!applicationId,
//     isInFlight: (list) => list?.some((d) => d.status === 'PENDING'),
//     intervalMs: 3000,
//     capMs: 30000,
//   });
export const useStatusPolling = ({
  queryKey,
  queryFn,
  enabled = true,
  isInFlight,
  intervalMs = 3000,
  capMs = 30_000,
  ...rest
}) =>
  useQuery({
    queryKey,
    queryFn,
    enabled,
    refetchInterval: (query) => {
      const data = query.state.data;
      if (!isInFlight?.(data)) return false;

      // Cap polling. dataUpdatedAt is when the first response arrived, so the
      // cap counts from when we actually started watching the in-flight rows.
      const startedAt = query.state.dataUpdatedAt || Date.now();
      if (Date.now() - startedAt >= capMs) return false;

      return intervalMs;
    },
    ...rest,
  });
