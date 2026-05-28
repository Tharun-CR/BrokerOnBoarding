import { RoleBadgeClass, RoleLabel, normalizeRole } from '../../utils/role';

export default function RoleBadge({ role }) {
  const normalized = normalizeRole(role) ?? role;
  const cls = RoleBadgeClass[normalized] ?? 'bg-neutral';
  const label = RoleLabel[normalized] ?? role ?? 'Unknown';
  return <span className={`badge ${cls}`}>{label}</span>;
}
