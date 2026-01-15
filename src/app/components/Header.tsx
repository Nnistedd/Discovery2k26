import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Search, Bell, User, ChevronDown, Globe, MessageSquare } from 'lucide-react';
import { Input } from '@/app/components/ui/input';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu';
import { useNotifications } from '@/app/contexts/NotificationContext';

interface HeaderProps {
  userName: string;
  userEmail: string;
  onOpenChat: () => void;
  onNavigate?: (page: string) => void;
}

export function Header({ userName, userEmail, onOpenChat, onNavigate }: HeaderProps) {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

  const handleNotificationClick = async (notificationId: string) => {
    await markAsRead(notificationId);
  };

  const handleViewAllNotifications = () => {
    if (onNavigate) {
      onNavigate('notifications');
    }
  };

  const handleUserMenuClick = (action: string) => {
    if (onNavigate) {
      onNavigate(action);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-500';
      case 'medium':
        return 'bg-orange-500';
      case 'low':
        return 'bg-blue-500';
      default:
        return 'bg-slate-300';
    }
  };

  return (
    <header className="h-20 bg-white border-b-2 border-[#0066CC] flex items-center justify-between px-8 shadow-sm">
      {/* Logo & Search */}
      <div className="flex items-center gap-6 flex-1">
        {/* LuxTrack Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm p-1">
            <img src="https://images.unsplash.com/photo-1633419461186-7d40a38105ec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaW5pbWFsJTIwYWJzdHJhY3QlMjBsb2dvfGVufDF8fHx8MTc2ODQ5MzAxOXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral" alt="Logo" className="w-full h-full object-cover rounded-md" />
          </div>
          <div className="hidden md:block">
            <div className="text-xl font-bold text-[#003366]">LuxTrack</div>
            <div className="text-xs text-[#6C757D]">Suivi de Projets</div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex-1 max-w-xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#6C757D]" />
            <Input
              type="search"
              placeholder="Rechercher un projet, livrable ou utilisateur..."
              className="pl-11 h-11 bg-[#F8F9FA] border-[#DEE2E6] focus:border-[#0066CC] focus:ring-[#0066CC] rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center space-x-3">
        {/* Language Selector */}
        <button className="hidden lg:flex items-center gap-2 px-3 py-2 text-sm text-[#495057] hover:bg-[#F8F9FA] rounded-lg transition-colors">
          <Globe className="w-4 h-4" />
          <span>FR</span>
        </button>

        {/* Assistant AI Button */}
        <Button
          onClick={onOpenChat}
          className="hidden md:flex items-center gap-2 bg-gradient-to-r from-[#FF6B35] to-[#FF8C5A] hover:from-[#FF8C5A] hover:to-[#FF6B35] text-white h-11 px-4 rounded-lg shadow-md hover:shadow-lg transition-all"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Assistant IA</span>
        </Button>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger className="relative inline-flex items-center justify-center rounded-lg p-2.5 hover:bg-[#F8F9FA] transition-colors">
            <Bell className="w-5 h-5 text-[#495057]" />
            {unreadCount > 0 && (
              <Badge 
                className="absolute -top-1 -right-1 h-5 min-w-5 flex items-center justify-center p-0 text-xs bg-[#FF6B35] hover:bg-[#FF6B35] border-2 border-white"
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </Badge>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-96">
            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-[#003366] to-[#0066CC] text-white">
              <DropdownMenuLabel className="p-0 text-white font-semibold">Notifications</DropdownMenuLabel>
              {unreadCount > 0 && (
                <Badge className="bg-[#FF6B35] hover:bg-[#FF6B35] text-white">
                  {unreadCount} nouvelle{unreadCount > 1 ? 's' : ''}
                </Badge>
              )}
            </div>
            {unreadCount > 0 && (
              <div className="px-4 py-2 bg-[#F8F9FA] border-b">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={markAllAsRead}
                  className="h-auto p-0 text-xs text-[#0066CC] hover:text-[#003366] font-medium"
                >
                  Tout marquer comme lu
                </Button>
              </div>
            )}
            <div className="max-h-[400px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-[#6C757D]">
                  <Bell className="w-12 h-12 mx-auto mb-3 text-[#DEE2E6]" />
                  <p className="text-sm font-medium">Aucune notification</p>
                  <p className="text-xs mt-1">Vous êtes à jour !</p>
                </div>
              ) : (
                <>
                  {notifications.slice(0, 5).map((notification) => (
                    <div
                      key={notification.id}
                      className={`p-4 hover:bg-[#F8F9FA] cursor-pointer border-b border-[#DEE2E6] transition-colors ${
                        !notification.read ? 'bg-blue-50/50' : ''
                      }`}
                      onClick={() => handleNotificationClick(notification.id)}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${
                          notification.read ? 'bg-[#DEE2E6]' : getPriorityColor(notification.priority)
                        }`}></div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm leading-relaxed ${
                            notification.read ? 'text-[#6C757D]' : 'text-[#212529] font-medium'
                          }`}>
                            {notification.message}
                          </p>
                          <p className="text-xs text-[#ADB5BD] mt-1.5">
                            {formatDistanceToNow(new Date(notification.timestamp), {
                              addSuffix: true,
                              locale: fr,
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                  {notifications.length > 5 && (
                    <button
                      onClick={handleViewAllNotifications}
                      className="w-full p-4 text-sm text-[#0066CC] hover:bg-[#F8F9FA] font-medium transition-colors border-t-2 border-[#DEE2E6]"
                    >
                      Voir toutes les notifications ({notifications.length})
                    </button>
                  )}
                </>
              )}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex items-center gap-3 rounded-lg p-2 hover:bg-[#F8F9FA] transition-colors">
            <div className="w-10 h-10 bg-gradient-to-br from-[#0066CC] to-[#3399FF] rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
            <div className="hidden lg:block text-left">
              <p className="text-sm font-semibold text-[#212529]">{userName}</p>
              <p className="text-xs text-[#6C757D]">{userEmail}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-[#ADB5BD] hidden lg:block" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="px-3 py-2 bg-[#F8F9FA]">
              <p className="text-sm font-semibold text-[#212529]">{userName}</p>
              <p className="text-xs text-[#6C757D]">{userEmail}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => handleUserMenuClick('account')} className="cursor-pointer">
              <User className="w-4 h-4 mr-2 text-[#6C757D]" />
              Mon profil
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleUserMenuClick('settings')} className="cursor-pointer">
              <svg className="w-4 h-4 mr-2 text-[#6C757D]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Paramètres
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleUserMenuClick('help')} className="cursor-pointer">
              <svg className="w-4 h-4 mr-2 text-[#6C757D]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Aide
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}