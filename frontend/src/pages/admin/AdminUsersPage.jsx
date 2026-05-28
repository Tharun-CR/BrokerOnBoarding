import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-toastify';

import * as authApi from '../../services/authApi';
import { Role } from '../../utils/role';

const schema = z.object({
  name: z.string().min(1, 'Required'),
  email: z.string().email('Invalid email'),
  phone: z
    .string()
    .regex(/^\d{10}$/, 'Phone must be exactly 10 digits')
    .optional()
    .or(z.literal('')),
  password: z.string().min(8, 'Min 8 characters'),
  role: z.enum(Object.values(Role)),
});

export default function AdminUsersPage() {
  const [pending, setPending] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role: Role.OPS },
  });

  const onSubmit = async (values) => {
    setPending(true);
    try {
      await authApi.register(values);
      toast.success(`User ${values.email} created`);
      reset({ role: values.role });
    } catch (err) {
      toast.error(err?.response?.data?.message ?? 'Failed to create user');
    } finally {
      setPending(false);
    }
  };

  return (
    <div>
      <h2 className="bo-hero-title" style={{ fontSize: '1.5rem' }}>
        Users
      </h2>
      <p className="bo-hero-subtitle" style={{ fontSize: '0.95rem' }}>
        Create operator, compliance, and admin accounts. A full user list view
        will arrive when the backend exposes it.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="bo-upload-card vstack gap-3">
        <h3 className="bo-upload-card-title">Add user</h3>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Name</label>
            <input
              className={`form-control ${errors.name ? 'is-invalid' : ''}`}
              {...register('name')}
            />
            {errors.name && <div className="invalid-feedback">{errors.name.message}</div>}
          </div>
          <div className="col-md-6">
            <label className="form-label">Email</label>
            <input
              type="email"
              className={`form-control ${errors.email ? 'is-invalid' : ''}`}
              {...register('email')}
            />
            {errors.email && (
              <div className="invalid-feedback">{errors.email.message}</div>
            )}
          </div>
          <div className="col-md-4">
            <label className="form-label">Phone</label>
            <input
              className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
              {...register('phone')}
            />
            {errors.phone && (
              <div className="invalid-feedback">{errors.phone.message}</div>
            )}
          </div>
          <div className="col-md-4">
            <label className="form-label">Password</label>
            <input
              type="password"
              className={`form-control ${errors.password ? 'is-invalid' : ''}`}
              {...register('password')}
            />
            {errors.password && (
              <div className="invalid-feedback">{errors.password.message}</div>
            )}
          </div>
          <div className="col-md-4">
            <label className="form-label">Role</label>
            <select className="form-select" {...register('role')}>
              {Object.values(Role).map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button
          type="submit"
          className="bo-btn-dark align-self-end"
          disabled={pending}
        >
          {pending ? 'Creating…' : 'Create user'}
        </button>
      </form>
    </div>
  );
}
