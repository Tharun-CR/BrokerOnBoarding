import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-toastify';

import { register as registerApi } from '../../services/authApi';
import { useAuth } from '../../context/AuthContext';
import { ApplicantType, ApplicantTypeLabel } from '../../utils/applicantType';

const schema = z
  .object({
    name: z.string().min(2, 'Name is required'),
    email: z.string().email('Enter a valid email'),
    phone: z.string().regex(/^\d{10}$/, 'Phone must be 10 digits'),
    applicantType: z.enum(Object.values(ApplicantType)),
    password: z
      .string()
      .min(8, 'Min 8 characters')
      .regex(/[A-Z]/, 'Must include an uppercase letter')
      .regex(/\d/, 'Must include a digit'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords must match',
  });

const apiMessage = (error, fallback) =>
  error?.response?.data?.message ?? error?.message ?? fallback;

export default function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { applicantType: ApplicantType.INDIVIDUAL },
  });

  const onSubmit = async (values) => {
    // Backend's /api/auth/register auto-creates a Prospect + Application for
    // applicant accounts and returns the applicationId in the response.
    let applicationId = null;
    try {
      const result = await registerApi(
        {
          name: values.name,
          email: values.email,
          phone: values.phone,
          password: values.password,
          role: 'Applicant',
          status: 'Active',
        },
        values.applicantType,
      );
      applicationId = result?.applicationId ?? null;
    } catch (err) {
      toast.error(apiMessage(err, 'Registration failed'));
      return;
    }

    // Auto-login so the wizard's API calls go out authenticated. The login
    // response also carries applicationId for applicants; fall back to it if
    // the register response didn't include one.
    let user;
    try {
      user = await login(values.email, values.password);
    } catch {
      toast.info('Account created — please sign in to continue.');
      navigate('/login', { replace: true });
      return;
    }

    const target = applicationId ?? user?.applicationId;
    if (target) {
      toast.success("You're in. Let's get your application started.");
      navigate(`/onboard/${target}`, { replace: true });
    } else {
      navigate('/', { replace: true });
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: 520 }}>
      <div className="text-center mb-4">
        <i className="bi bi-person-plus fs-1 text-primary" />
        <h1 className="h3 mt-2">Create your account</h1>
        <p className="text-muted">
          Self-registration is for applicants only. We&apos;ll start your
          application automatically once you sign up.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="card shadow-sm"
        autoComplete="on"
      >
        <div className="card-body">
          <div className="mb-3">
            <label htmlFor="name" className="form-label">Full name</label>
            <input
              id="name"
              autoComplete="name"
              className={`form-control ${errors.name ? 'is-invalid' : ''}`}
              {...register('name')}
            />
            {errors.name && (
              <div className="invalid-feedback">{errors.name.message}</div>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="email" className="form-label">Email</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className={`form-control ${errors.email ? 'is-invalid' : ''}`}
              {...register('email')}
            />
            {errors.email && (
              <div className="invalid-feedback">{errors.email.message}</div>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="phone" className="form-label">Phone</label>
            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              maxLength={10}
              className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
              {...register('phone')}
            />
            {errors.phone && (
              <div className="invalid-feedback">{errors.phone.message}</div>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="applicantType" className="form-label">
              Applicant type
            </label>
            <select
              id="applicantType"
              className={`form-select ${errors.applicantType ? 'is-invalid' : ''}`}
              {...register('applicantType')}
            >
              {Object.values(ApplicantType).map((t) => (
                <option key={t} value={t}>
                  {ApplicantTypeLabel[t]}
                </option>
              ))}
            </select>
            <div className="form-text">
              Choose the account type that applies to you. Most retail clients
              should pick Individual.
            </div>
            {errors.applicantType && (
              <div className="invalid-feedback">
                {errors.applicantType.message}
              </div>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="password" className="form-label">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              className={`form-control ${errors.password ? 'is-invalid' : ''}`}
              {...register('password')}
            />
            {errors.password && (
              <div className="invalid-feedback">{errors.password.message}</div>
            )}
            <div className="form-text">
              Min 8 chars with at least one uppercase letter and one digit.
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="confirmPassword" className="form-label">
              Confirm password
            </label>
            <input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
              {...register('confirmPassword')}
            />
            {errors.confirmPassword && (
              <div className="invalid-feedback">
                {errors.confirmPassword.message}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary w-100"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="spinner-border spinner-border-sm me-1" />
                Creating account…
              </>
            ) : (
              'Create account'
            )}
          </button>

          <p className="text-center mt-3 mb-0 small">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </form>
    </div>
  );
}
