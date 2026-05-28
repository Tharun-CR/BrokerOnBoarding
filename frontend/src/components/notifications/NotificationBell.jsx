import { useState } from 'react';

import { useAuth } from '../../context/AuthContext';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useUserNotifications,
} from '../../hooks/useNotifications';
import NotificationItem from './NotificationItem';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const userId = user?.userId;
  const { data = [], isLoading } = useUserNotifications(userId);
  const markRead = useMarkNotificationRead(userId);
  const markAll = useMarkAllNotificationsRead(userId);

  const count = data.length;

  if (!userId) return null;

  return (
    <div className="position-relative">
      <button
        type="button"
        className="bo-icon-btn"
        aria-label="Notifications"
        title="Notifications"
        onClick={() => setOpen((v) => !v)}
      >
        <i className="bi bi-bell" />
        {count > 0 && <span className="bo-icon-btn-dot" />}
      </button>
      {open && (
        <>
          <div
            className="position-fixed top-0 start-0 w-100 h-100"
            style={{ zIndex: 1040 }}
            onClick={() => setOpen(false)}
          />
          <div
            className="bo-upload-card position-absolute end-0 mt-2 shadow"
            style={{ zIndex: 1050, width: 380, maxHeight: 480, overflowY: 'auto' }}
          >
            <div className="d-flex justify-content-between align-items-center mb-2 gap-2">
              <h3 className="bo-upload-card-title mb-0">
                Notifications
                {count > 0 && (
                  <span className="badge bg-primary-subtle text-primary-emphasis ms-2">
                    {count}
                  </span>
                )}
              </h3>
              <div className="d-flex gap-1">
                {count > 0 && (
                  <button
                    type="button"
                    className="btn btn-sm btn-link p-0"
                    disabled={markAll.isPending}
                    onClick={() => markAll.mutate()}
                  >
                    Mark all read
                  </button>
                )}
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setOpen(false)}
                />
              </div>
            </div>
            {isLoading ? (
              <p className="text-body-secondary small mb-0">Loading…</p>
            ) : data.length === 0 ? (
              <p className="bo-upload-card-desc mb-0">
                You&apos;re all caught up.
              </p>
            ) : (
              <div className="vstack gap-2">
                {data.map((n) => (
                  <NotificationItem
                    key={n.notificationId}
                    notification={n}
                    isPending={
                      markRead.isPending && markRead.variables === n.notificationId
                    }
                    onMarkRead={(id) => markRead.mutate(id)}
                  />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
