import { createContext, useState, type ReactNode } from 'react';
import './Notification.css';

export interface Notification {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface NotificationContextType {
  showNotification: (message: string, type: Notification['type']) => void;
}

// eslint-disable-next-line react-refresh/only-export-components
export const NotificationContext = createContext<NotificationContextType | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  function showNotification(message: string, type: Notification['type']) {
    const id = Date.now();
    setNotifications((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 3000);
  }

  return (
    <NotificationContext.Provider value={{ showNotification }}>
      {children}
      <div className="notifications">
        {notifications.map((n) => (
          <div key={n.id} className={`notification ${n.type}`}>
            {n.type === 'success' && '✅ '}
            {n.type === 'error' && '❌ '}
            {n.type === 'info' && 'ℹ️ '}
            {n.message}
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
}