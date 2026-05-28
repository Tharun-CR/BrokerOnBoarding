export const Channel = Object.freeze({
  DIRECT: 'DIRECT',
  PARTNER: 'PARTNER',
  BRANCH: 'BRANCH',
});

export const ChannelLabel = {
  [Channel.DIRECT]: 'Direct',
  [Channel.PARTNER]: 'Partner',
  [Channel.BRANCH]: 'Branch',
};

export const normalizeChannel = (raw) => {
  if (!raw || typeof raw !== 'string') return null;
  const upper = raw.toUpperCase();
  return Channel[upper] ?? null;
};
