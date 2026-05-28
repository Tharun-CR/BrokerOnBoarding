import {
  PermissionStatusBadgeClass,
  ProductLabel,
} from '../../utils/risk';

export default function ProductPermissionList({ permissions = [] }) {
  if (!permissions || permissions.length === 0) {
    return (
      <p className="bo-upload-card-desc mb-0">
        No product permissions assigned yet.
      </p>
    );
  }
  return (
    <table className="table table-sm align-middle mb-0">
      <thead>
        <tr>
          <th>Product</th>
          <th>Status</th>
          <th>Reason</th>
        </tr>
      </thead>
      <tbody>
        {permissions.map((p, idx) => (
          <tr key={`${p.product}-${idx}`}>
            <td>{ProductLabel[p.product] ?? p.product}</td>
            <td>
              <span
                className={`badge ${
                  PermissionStatusBadgeClass[p.permissionStatus] ??
                  'bg-secondary-subtle'
                }`}
              >
                {p.permissionStatus}
              </span>
            </td>
            <td className="text-body-secondary">{p.reason ?? '—'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
