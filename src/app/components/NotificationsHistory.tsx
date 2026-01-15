import { useState, useEffect } from 'react';
import { Bell, Check, Clock, AlertCircle, Mail, Upload, Trash2, Search } from 'lucide-react';
import { 
  getNotifications, 
  markNotificationAsRead, 
  markAllNotificationsAsRead, 
  deleteNotification, 
  clearAllNotifications,
  type Notification 
} from '@/lib/local-db';
import { toast } from 'sonner';

interface NotificationsHistoryProps {
  onNavigate: (page: string) => void;
  userRole: 'super-admin' | 'admin' | 'client';
}

export function NotificationsHistory({ onNavigate, userRole }: NotificationsHistoryProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  useEffect(() => {
    loadNotifications();
  }, []);

  async function loadNotifications() {
    try {
      setLoading(true);
      const data = await getNotifications();
      setNotifications(data);
    } catch (error: any) {
      console.error('Erreur chargement notifications:', error);
      toast.error(error.message || 'Impossible de charger les notifications');
    } finally {
      setLoading(false);
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'deadline':
        return <Clock className="w-5 h-5 text-orange-500" />;
      case 'upload':
        return <Upload className="w-5 h-5 text-blue-500" />;
      case 'project':
        return <Bell className="w-5 h-5 text-purple-500" />;
      case 'email':
        return <Mail className="w-5 h-5 text-green-500" />;
      default:
        return <Bell className="w-5 h-5 text-slate-500" />;
    }
  };

  const getPriorityBadge = (priority: string) => {
    const badges = {
      low: 'bg-slate-100 text-slate-700',
      medium: 'bg-blue-100 text-blue-700',
      high: 'bg-red-100 text-red-700',
    };

    const labels = {
      low: 'Basse',
      medium: 'Moyenne',
      high: 'Haute',
    };

    return (
      <span className={`px-2 py-1 rounded text-xs font-medium ${badges[priority as keyof typeof badges]}`}>
        {labels[priority as keyof typeof labels]}
      </span>
    );
  };

  const getRelativeTime = (timestamp: string) => {
    const now = Date.now();
    const time = new Date(timestamp).getTime();
    const diff = now - time;

    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 60) return `Il y a ${minutes} minute${minutes > 1 ? 's' : ''}`;
    if (hours < 24) return `Il y a ${hours} heure${hours > 1 ? 's' : ''}`;
    if (days < 7) return `Il y a ${days} jour${days > 1 ? 's' : ''}`;
    return new Date(timestamp).toLocaleDateString('fr-FR');
  };

  const markAsRead = (id: string) => {
    markNotificationAsRead(id);
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
    toast.success('Notification marquée comme lue');
  };

  const markAllAsRead = () => {
    markAllNotificationsAsRead();
    setNotifications(notifications.map(n => ({ ...n, read: true })));
    toast.success('Toutes les notifications marquées comme lues');
  };

  const handleDeleteNotification = async (id: string) => {
    try {
      await deleteNotification(id);
      setNotifications(notifications.filter(n => n.id !== id));
      toast.success('Notification supprimée');
    } catch (error: any) {
      console.error('Erreur suppression notification:', error);
      toast.error('Impossible de supprimer la notification');
    }
  };

  const clearAll = async () => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer toutes les notifications ?')) {
      return;
    }
    try {
      await clearAllNotifications();
      setNotifications([]);
      toast.success('Toutes les notifications supprimées');
    } catch (error: any) {
      console.error('Erreur suppression notifications:', error);
      toast.error('Impossible de supprimer les notifications');
    }
  };

  const filteredNotifications = notifications.filter(notification => {
    const matchesSearch = notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         notification.message.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesReadFilter = filter === 'all' || 
                             (filter === 'unread' && !notification.read) ||
                             (filter === 'read' && notification.read);
    const matchesType = typeFilter === 'all' || notification.type === typeFilter;
    return matchesSearch && matchesReadFilter && matchesType;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Notifications</h1>
          <p className="text-slate-500 mt-1">
            {unreadCount} notification{unreadCount > 1 ? 's' : ''} non lue{unreadCount > 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex gap-2">
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="px-4 py-2 text-sm text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
            >
              Tout marquer comme lu
            </button>
          )}
          {notifications.length > 0 && (
            <button
              onClick={clearAll}
              className="px-4 py-2 text-sm text-red-600 border border-red-600 rounded-lg hover:bg-red-50 transition-colors"
            >
              Tout supprimer
            </button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="text-sm text-slate-500">Total</div>
          <div className="text-2xl font-semibold text-slate-900 mt-1">{notifications.length}</div>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="text-sm text-slate-500">Non lues</div>
          <div className="text-2xl font-semibold text-blue-600 mt-1">{unreadCount}</div>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="text-sm text-slate-500">Priorité haute</div>
          <div className="text-2xl font-semibold text-red-600 mt-1">
            {notifications.filter(n => n.priority === 'high').length}
          </div>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="text-sm text-slate-500">Aujourd'hui</div>
          <div className="text-2xl font-semibold text-green-600 mt-1">
            {notifications.filter(n => {
              const diff = Date.now() - new Date(n.timestamp).getTime();
              return diff < 24 * 60 * 60 * 1000;
            }).length}
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 mb-6">
        <div className="flex gap-4 flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Rechercher une notification..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Toutes</option>
            <option value="unread">Non lues</option>
            <option value="read">Lues</option>
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Tous les types</option>
            <option value="deadline">Deadlines</option>
            <option value="upload">Uploads</option>
            <option value="project">Projets</option>
            <option value="email">Emails</option>
          </select>
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {filteredNotifications.map((notification) => (
          <div
            key={notification.id}
            className={`bg-white rounded-lg border transition-all ${
              notification.read 
                ? 'border-slate-200' 
                : 'border-blue-200 bg-blue-50'
            }`}
          >
            <div className="p-4">
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-lg ${
                  notification.read ? 'bg-slate-100' : 'bg-white'
                }`}>
                  {getTypeIcon(notification.type)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900">{notification.title}</h3>
                      <p className="text-sm text-slate-600 mt-1">{notification.message}</p>
                    </div>
                    {getPriorityBadge(notification.priority)}
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs text-slate-500">
                      {getRelativeTime(notification.timestamp)}
                    </span>
                    <div className="flex items-center gap-2">
                      {!notification.read && (
                        <button
                          onClick={() => markAsRead(notification.id)}
                          className="px-3 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteNotification(notification.id)}
                        className="px-3 py-1 text-xs text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredNotifications.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg border border-slate-200">
          <Bell className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">Aucune notification trouvée</p>
        </div>
      )}
    </div>
  );
}