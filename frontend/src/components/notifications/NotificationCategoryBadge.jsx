import {
  NotificationCategoryBadgeClass,
  NotificationCategoryLabel,
  normalizeNotificationCategory,
} from '../../utils/notification';

export default function NotificationCategoryBadge({ category }) {
  const normalized = normalizeNotificationCategory(category);
  if (!normalized) {
    return <span className="badge bg-secondary-subtle">{category ?? '—'}</span>;
  }
  return (
    <span className={`badge ${NotificationCategoryBadgeClass[normalized]}`}>
      {NotificationCategoryLabel[normalized]}
    </span>
  );
}
