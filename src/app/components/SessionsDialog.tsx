import { useState } from 'react';
import { X, Monitor, Smartphone, Laptop, Tablet, MapPin, Clock, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

/**
 * Dialog component for managing active user sessions
 */
interface SessionsDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Session {
  id: string;
  device: string;
  deviceType: 'desktop' | 'mobile' | 'tablet';
  location: string;
  ip: string;
  lastActive: string;
  isCurrent: boolean;
}

export function SessionsDialog({ isOpen, onClose }: SessionsDialogProps) {
  const [sessions, setSessions] = useState<Session[]>([
    {
      id: '1',
      device: 'Chrome sur Windows',
      deviceType: 'desktop',
      location: 'Luxembourg, Luxembourg',
      ip: '192.168.1.100',
      lastActive: 'Actif maintenant',
      isCurrent: true,
    },
    {
      id: '2',
      device: 'Safari sur iPhone 14',
      deviceType: 'mobile',
      location: 'Luxembourg, Luxembourg',
      ip: '192.168.1.101',
      lastActive: 'Il y a 2 heures',
      isCurrent: false,
    },
  ]);

  const [isLoading, setIsLoading] = useState(false);

  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType) {
      case 'mobile':
        return <Smartphone className="w-5 h-5" />;
      case 'tablet':
        return <Tablet className="w-5 h-5" />;
      default:
        return <Monitor className="w-5 h-5" />;
    }
  };

  const handleRevokeSession = (sessionId: string) => {
    setIsLoading(true);
    setTimeout(() => {
      setSessions(sessions.filter(s => s.id !== sessionId));
      setIsLoading(false);
      toast.success('✅ Session révoquée avec succès');
    }, 1000);
  };

  const handleRevokeAllOthers = () => {
    setIsLoading(true);
    setTimeout(() => {
      setSessions(sessions.filter(s => s.isCurrent));
      setIsLoading(false);
      toast.success('✅ Toutes les autres sessions ont été révoquées');
    }, 1500);
  };

  if (!isOpen) return null;

  const otherSessions = sessions.filter(s => !s.isCurrent);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Laptop className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                Sessions actives
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {sessions.length} {sessions.length > 1 ? 'appareils connectés' : 'appareil connecté'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Info Alert */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-900 dark:text-blue-100">
                <p className="font-medium mb-1">Gérez vos sessions actives</p>
                <p>Si vous remarquez une activité suspecte, révoquez immédiatement la session concernée et changez votre mot de passe.</p>
              </div>
            </div>
          </div>

          {/* Current Session */}
          <div>
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
              Session actuelle
            </h3>
            {sessions.filter(s => s.isCurrent).map((session) => (
              <div
                key={session.id}
                className="bg-green-50 dark:bg-green-900/20 border-2 border-green-200 dark:border-green-800 rounded-lg p-4"
              >
                <div className="flex items-start justify-between">
                  <div className="flex gap-3 flex-1">
                    <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg text-green-600 dark:text-green-400">
                      {getDeviceIcon(session.deviceType)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-slate-900 dark:text-white">
                          {session.device}
                        </h4>
                        <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs font-medium rounded-full">
                          Actif
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                          <MapPin className="w-4 h-4" />
                          <span>{session.location}</span>
                          <span className="text-slate-400">•</span>
                          <span className="font-mono text-xs">{session.ip}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                          <Clock className="w-4 h-4" />
                          <span>{session.lastActive}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Other Sessions */}
          {otherSessions.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Autres sessions ({otherSessions.length})
                </h3>
                <button
                  onClick={handleRevokeAllOthers}
                  disabled={isLoading}
                  className="text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-medium disabled:opacity-50"
                >
                  Révoquer toutes les autres
                </button>
              </div>
              <div className="space-y-3">
                {otherSessions.map((session) => (
                  <div
                    key={session.id}
                    className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-4"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex gap-3 flex-1">
                        <div className="p-2 bg-slate-200 dark:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-400">
                          {getDeviceIcon(session.deviceType)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-slate-900 dark:text-white mb-1">
                            {session.device}
                          </h4>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                              <MapPin className="w-4 h-4" />
                              <span>{session.location}</span>
                              <span className="text-slate-400">•</span>
                              <span className="font-mono text-xs">{session.ip}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                              <Clock className="w-4 h-4" />
                              <span>{session.lastActive}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleRevokeSession(session.id)}
                        disabled={isLoading}
                        className="ml-3 px-3 py-1.5 text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50"
                      >
                        Révoquer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-700">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}