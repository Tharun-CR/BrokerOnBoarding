export const NotificationCategory = Object.freeze({
  PENDENCY: 'PENDENCY',
  ESIGN: 'ESIGN',
  AML: 'AML',
  APPROVAL: 'APPROVAL',
});

export const NotificationCategoryLabel = {
  [NotificationCategory.PENDENCY]: 'Pendency',
  [NotificationCategory.ESIGN]: 'e-Sign',
  [NotificationCategory.AML]: 'AML',
  [NotificationCategory.APPROVAL]: 'Approval',
};

export const NotificationCategoryBadgeClass = {
  [NotificationCategory.PENDENCY]: 'bg-warning-subtle text-warning-emphasis',
  [NotificationCategory.ESIGN]: 'bg-info-subtle text-info-emphasis',
  [NotificationCategory.AML]: 'bg-danger-subtle text-danger-emphasis',
  [NotificationCategory.APPROVAL]: 'bg-success-subtle text-success-emphasis',
};

export const NotificationCategoryIcon = {
  [NotificationCategory.PENDENCY]: 'bi-clock-history',
  [NotificationCategory.ESIGN]: 'bi-pen',
  [NotificationCategory.AML]: 'bi-shield-exclamation',
  [NotificationCategory.APPROVAL]: 'bi-check-circle',
};

export const NotificationStatus = Object.freeze({
  UNREAD: 'UNREAD',
  READ: 'READ',
  DISMISSED: 'DISMISSED',
});

export const normalizeNotificationCategory = (raw) => {
  if (!raw || typeof raw !== 'string') return null;
  const upper = raw.toUpperCase();
  return NotificationCategory[upper] ?? null;
};

// The backend Notification entity uses PascalCase column-mapped fields
// (NotificationID, UserID, Category…). Jackson serialises them as-is, so the
// JSON keys are also PascalCase. Normalise to camelCase so the rest of the
// SPA treats notifications like every other resource.
export const normalizeNotification = (raw) => {
  if (!raw || typeof raw !== 'object') return raw;
  return {
    notificationId: raw.notificationID ?? raw.NotificationID ?? raw.notificationId,
    userId: raw.userID ?? raw.UserID ?? raw.userId,
    message: raw.message ?? raw.Message,
    category:
      normalizeNotificationCategory(raw.category ?? raw.Category) ??
      raw.category ??
      raw.Category,
    status: raw.status ?? raw.Status,
    createdDate: raw.createdDate ?? raw.CreatedDate,
  };
};
