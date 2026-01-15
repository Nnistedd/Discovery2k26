import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  clearAllNotifications,
  Notification,
} from '@/lib/local-db';
import { playNotificationSoundIfEnabled } from '@/lib/notification-sound';

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  refresh: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotif: (id: string) => Promise<void>;
  clearAll: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({
  children,
  userId,
}: {
  children: ReactNode;
  userId: string;
}) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [previousUnreadCount, setPreviousUnreadCount] = useState(0);

  const refresh = async () => {
    setLoading(true);
    try {
      const notifs = await getNotifications(userId);
      setNotifications(notifs);
      
      // Calculer le nombre de notifications non lues
      const currentUnreadCount = notifs.filter(n => !n.read).length;
      
      // Jouer le son uniquement si de nouvelles notifications sont arrivées
      if (currentUnreadCount > previousUnreadCount && previousUnreadCount > 0) {
        playNotificationSoundIfEnabled();
      }
      
      setPreviousUnreadCount(currentUnreadCount);
    } catch (error) {
      console.error('Erreur lors du chargement des notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id: string) => {
    await markNotificationAsRead(id);
    await refresh();
  };

  const markAllAsRead = async () => {
    await markAllNotificationsAsRead(userId);
    await refresh();
  };

  const deleteNotif = async (id: string) => {
    await deleteNotification(id);
    await refresh();
  };

  const clearAll = async () => {
    await clearAllNotifications(userId);
    await refresh();
  };

  useEffect(() => {
    refresh();

    // Rafraîchir toutes les 30 secondes
    const interval = setInterval(refresh, 30000);

    return () => clearInterval(interval);
  }, [userId]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        refresh,
        markAsRead,
        markAllAsRead,
        deleteNotif,
        clearAll,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}