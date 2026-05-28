import axios from './axios';
import { toBackendRole } from '../utils/role';

export const login = (email, password) =>
  axios.post('/api/auth/login', { email, password }).then((r) => r.data);

// Backend's User entity has Role + Status enums in PascalCase
// (Ops/Admin/..., Active/Locked/Disabled) and Status is @Column(nullable=false).
// Translate role casing and default status so admin-create works.
// applicantType is read by the backend as @RequestParam (default INDIVIDUAL)
// and used when auto-creating a Prospect+Application for applicant signups.
export const register = (payload, applicantType = 'INDIVIDUAL') => {
  const body = {
    ...payload,
    role: toBackendRole(payload.role),
    status: payload.status ?? 'Active',
  };
  return axios
    .post('/api/auth/register', body, { params: { applicantType } })
    .then((r) => r.data);
};
