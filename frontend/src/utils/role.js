export const Role = Object.freeze({
  APPLICANT: 'APPLICANT',
  AGENT: 'AGENT',
  OPS: 'OPS',
  COMPLIANCE: 'COMPLIANCE',
  ADMIN: 'ADMIN',
});

export const RoleLabel = {
  [Role.APPLICANT]: 'Applicant',
  [Role.AGENT]: 'Agent',
  [Role.OPS]: 'Ops',
  [Role.COMPLIANCE]: 'Compliance',
  [Role.ADMIN]: 'Admin',
};

export const RoleBadgeClass = {
  [Role.APPLICANT]: 'bg-primary-subtle',
  [Role.AGENT]: 'bg-info-subtle',
  [Role.OPS]: 'bg-neutral',
  [Role.COMPLIANCE]: 'bg-warning-subtle',
  [Role.ADMIN]: 'bg-neutral',
};

export const normalizeRole = (raw) => {
  if (!raw || typeof raw !== 'string') return null;
  const upper = raw.toUpperCase();
  return Role[upper] ?? null;
};

// Backend enums use PascalCase (Applicant, Agent, Ops, Compliance, Admin).
// Map our uppercase frontend values to the casing Jackson expects on POST.
const ROLE_TO_BACKEND = {
  [Role.APPLICANT]: 'Applicant',
  [Role.AGENT]: 'Agent',
  [Role.OPS]: 'Ops',
  [Role.COMPLIANCE]: 'Compliance',
  [Role.ADMIN]: 'Admin',
};

export const toBackendRole = (frontendRole) =>
  ROLE_TO_BACKEND[frontendRole] ?? frontendRole;
