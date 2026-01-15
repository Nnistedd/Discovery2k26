import { useState } from 'react';
import { Home, FolderKanban, Users, FileText, Settings, LogOut, MessageCircle, Bell, ChevronLeft, ChevronRight, Upload, BarChart3, Brain } from 'lucide-react';
import { Button } from '@/app/components/ui/button';

interface SidebarProps {
  role: 'super-admin' | 'admin' | 'client';
  currentPage: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
}

export function Sidebar({ role, currentPage, onNavigate, onLogout }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const superAdminMenuItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: Home },
    { id: 'projects', label: 'Projets', icon: FolderKanban },
    { id: 'users', label: 'Utilisateurs', icon: Users },
    { id: 'deliverables', label: 'Livrables', icon: FileText },
    { id: 'uploads', label: 'Tous les fichiers', icon: Upload },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  const adminMenuItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: Home },
    { id: 'projects', label: 'Mes Projets', icon: FolderKanban },
    { id: 'deliverables', label: 'Mes Livrables', icon: FileText },
    { id: 'uploads', label: 'Fichiers & Uploads', icon: Upload },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  const clientMenuItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: Home },
    { id: 'projects', label: 'Mes Projets', icon: FolderKanban },
    { id: 'deliverables', label: 'Livrables', icon: FileText },
    { id: 'uploads', label: 'Mes Uploads', icon: Upload },
  ];

  const menuItems = role === 'super-admin' ? superAdminMenuItems : role === 'admin' ? adminMenuItems : clientMenuItems;

  return (
    <aside className={`${isCollapsed ? 'w-20' : 'w-72'} bg-gradient-to-b from-[#003366] to-[#001a33] text-white h-screen flex flex-col transition-all duration-300 relative shadow-xl`}>
      {/* Toggle Button */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-4 top-24 bg-gradient-to-r from-[#FF6B35] to-[#FF8C5A] rounded-full p-2 hover:shadow-lg transition-all z-10 shadow-md"
        title={isCollapsed ? 'Étendre' : 'Réduire'}
      >
        {isCollapsed ? (
          <ChevronRight className="w-4 h-4 text-white" />
        ) : (
          <ChevronLeft className="w-4 h-4 text-white" />
        )}
      </button>

      {/* Logo & Header */}
      <div className="p-6 border-b border-white/10">
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-4'}`}>
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg p-1.5">
            <img src="https://images.unsplash.com/photo-1633419461186-7d40a38105ec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaW5pbWFsJTIwYWJzdHJhY3QlMjBsb2dvfGVufDF8fHx8MTc2ODQ5MzAxOXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral" alt="Logo" className="w-full h-full object-cover rounded-lg" />
          </div>
          {!isCollapsed && (
            <div>
              <h1 className="font-bold text-xl tracking-tight">LuxTrack</h1>
              <p className="text-xs text-blue-200 font-medium mt-0.5">
                {role === 'super-admin' ? 'Super Administrateur' : role === 'admin' ? 'Administrateur' : 'Client'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`
                w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all group
                ${isCollapsed ? 'justify-center' : ''}
                ${isActive 
                  ? 'bg-gradient-to-r from-[#FF6B35] to-[#FF8C5A] text-white shadow-lg scale-105' 
                  : 'text-blue-100 hover:bg-white/10 hover:text-white hover:translate-x-1'
                }
              `}
              title={isCollapsed ? item.label : ''}
            >
              <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-white' : 'text-blue-200 group-hover:text-white'}`} />
              {!isCollapsed && (
                <span className={`text-sm font-medium ${isActive ? 'font-semibold' : ''}`}>
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="p-4 border-t border-white/10 space-y-2">
        <button
          onClick={() => onNavigate('settings')}
          className={`
            w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all
            ${isCollapsed ? 'justify-center' : ''}
            ${currentPage === 'settings'
              ? 'bg-gradient-to-r from-[#FF6B35] to-[#FF8C5A] text-white shadow-lg'
              : 'text-blue-100 hover:bg-white/10 hover:text-white'
            }
          `}
          title={isCollapsed ? 'Paramètres' : ''}
        >
          <Settings className="w-5 h-5 flex-shrink-0" />
          {!isCollapsed && <span className="text-sm font-medium">Paramètres</span>}
        </button>

        <button
          onClick={onLogout}
          className={`
            w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all
            ${isCollapsed ? 'justify-center' : ''}
            text-red-300 hover:bg-red-500/20 hover:text-red-200
          `}
          title={isCollapsed ? 'Déconnexion' : ''}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!isCollapsed && <span className="text-sm font-medium">Déconnexion</span>}
        </button>
      </div>

      {/* Footer Info */}
      {!isCollapsed && (
        <div className="p-4 border-t border-white/10 bg-black/20">
          <div className="flex items-center gap-2 text-xs text-blue-200 mb-3">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span>Système opérationnel</span>
          </div>
          <div className="flex items-center gap-3 pt-2 border-t border-white/5">
            <img src="https://images.unsplash.com/photo-1633419461186-7d40a38105ec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaW5pbWFsJTIwYWJzdHJhY3QlMjBsb2dvfGVufDF8fHx8MTc2ODQ5MzAxOXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral" alt="Logo" className="w-10 h-10 object-cover rounded-lg" />
            <div>
              <p className="text-sm font-semibold text-white">LuxTrack</p>
              <p className="text-xs text-blue-300">© 2026</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}