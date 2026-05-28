import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { useAuth } from '../../context/AuthContext';
import { Role } from '../../utils/role';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

const landingForRole = (role) => {
  switch (role) {
    case Role.OPS:
      return '/ops/kyc/queue';
    case Role.COMPLIANCE:
      return '/compliance/aml';
    case Role.ADMIN:
      return '/admin/users';
    case Role.AGENT:
    case Role.APPLICANT:
      return '/trade';
    default:
      return '/home';
  }
};

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [cooldown, setCooldown] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    try {
      const user = await login(values.email, values.password);
      navigate(landingForRole(user.role), { replace: true });
    } catch {
      setCooldown(true);
      setTimeout(() => setCooldown(false), 2000);
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: 480 }}>
      <div className="text-center mb-4">
        <i className="bi bi-shield-check fs-1 text-primary" />
        <h1 className="h3 mt-2">BrokerOnBoard</h1>
        <p className="text-muted">Sign in to continue</p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="card shadow-sm"
        autoComplete="on"
      >
        <div className="card-body">
          <div className="mb-3">
            <label htmlFor="email" className="form-label">Email</label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              className={`form-control ${errors.email ? 'is-invalid' : ''}`}
              {...register('email')}
            />
            {errors.email && (
              <div className="invalid-feedback">{errors.email.message}</div>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="password" className="form-label">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              className={`form-control ${errors.password ? 'is-invalid' : ''}`}
              {...register('password')}
            />
            {errors.password && (
              <div className="invalid-feedback">{errors.password.message}</div>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary w-100"
            disabled={isSubmitting || cooldown}
          >
            {isSubmitting ? (
              <>
                <span className="spinner-border spinner-border-sm me-1" />
                Signing in…
              </>
            ) : cooldown ? (
              'Please wait…'
            ) : (
              'Sign in'
            )}
          </button>

          <p className="text-center mt-3 mb-0 small">
            Don&apos;t have an account? <Link to="/register">Register</Link>
          </p>
        </div>
      </form>
    </div>
  );
}
