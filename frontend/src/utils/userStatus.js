export const UserStatus = Object.freeze({
  ACTIVE: 'ACTIVE',
  LOCKED: 'LOCKED',
  DISABLED: 'DISABLED',
});

export const UserStatusBadgeClass = {
  [UserStatus.ACTIVE]: 'bg-success-subtle',
  [UserStatus.LOCKED]: 'bg-warning-subtle',
  [UserStatus.DISABLED]: 'bg-danger-subtle',
};

export const normalizeStatus = (raw) => {
  if (!raw || typeof raw !== 'string') return null;
  const upper = raw.toUpperCase();
  return UserStatus[upper] ?? null;
};
