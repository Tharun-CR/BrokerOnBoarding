import {
  NotificationCategoryIcon,
  NotificationStatus,
} from '../../utils/notification';
import NotificationCategoryBadge from './NotificationCategoryBadge';

const fmt = (iso) => {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return '';
  }
};

export default function NotificationItem({ notification, onMarkRead, isPending }) {
  const isUnread = notification.status === NotificationStatus.UNREAD;
  const icon = NotificationCategoryIcon[notification.category] ?? 'bi-bell';

  return (
    <div
      className="border rounded p-2 d-flex gap-2 align-items-start"
      style={{
        background: isUnread ? 'var(--bo-brand-subtle)' : 'transparent',
        opacity: isPending ? 0.6 : 1,
      }}
    >
      <i className={`bi ${icon} fs-5 mt-1 text-body-secondary`} />
      <div className="flex-grow-1 min-w-0">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
          <NotificationCategoryBadge category={notification.category} />
          <small className="text-body-secondary text-nowrap">
            {fmt(notification.createdDate)}
          </small>
        </div>
        <div className="small">{notification.message}</div>
        {isUnread && onMarkRead && (
          <button
            type="button"
            className="btn btn-sm btn-link p-0 mt-1"
            disabled={isPending}
            onClick={() => onMarkRead(notification.notificationId)}
          >
            Mark as read
          </button>
        )}
      </div>
    </div>
  );
}
