import { useState } from 'react';
import '@/styles/index.css';
import { SettingsProvider } from '@/app/contexts/SettingsContext';
import { NotificationProvider } from '@/app/contexts/NotificationContext';
import { Toaster, toast } from 'sonner';
import { Login } from '@/app/components/Login';
import { Sidebar } from '@/app/components/Sidebar';
import { Header } from '@/app/components/Header';
import { Chatbot } from '@/app/components/Chatbot';
import { SuperAdminDashboard } from '@/app/components/SuperAdminDashboard';
import { AdminDashboard } from '@/app/components/AdminDashboard';
import { ClientDashboard } from '@/app/components/ClientDashboard';
import { ProjectDetail } from '@/app/components/ProjectDetail';
import { EmailTemplates } from '@/app/components/EmailTemplates';
import { UsersManagement } from '@/app/components/UsersManagement';
import { ProjectsManagement } from '@/app/components/ProjectsManagement';
import { DeliverablesManagement } from '@/app/components/DeliverablesManagement';
import { AIDocuments } from '@/app/components/AIDocuments';
import { Settings } from '@/app/components/Settings';
import { NotificationsHistory } from '@/app/components/NotificationsHistory';
import { MyUploads } from '@/app/components/MyUploads';
import { Account } from '@/app/components/Account';
import { Help } from '@/app/components/Help';
import { Trash } from '@/app/components/Trash';

// LuxTrack Platform - Main Application Component
type UserRole = 'super-admin' | 'admin' | 'client' | null;
type Page = 'dashboard' | 'projects' | 'users' | 'deliverables' | 'uploads' | 'settings' | 'project-detail' | 'email-templates' | 'notifications' | 'account' | 'help' | 'ai-documents' | 'trash' | 'collaborators';

function App() {
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>(undefined);

  const handleLogin = (role: 'super-admin' | 'admin' | 'client') => {
    setUserRole(role);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    setUserRole(null);
    setCurrentPage('dashboard');
    setIsChatOpen(false);
    setSelectedProjectId(undefined);
  };

  const handleNavigate = (page: string, projectId?: string) => {
    setCurrentPage(page as Page);
    if (page === 'project-detail' && projectId) {
      setSelectedProjectId(projectId);
    }
  };

  const getUserInfo = () => {
    switch (userRole) {
      case 'super-admin':
        return { id: 'user-1', name: 'Marie Dubois', email: 'superadmin@luxtrack.com' };
      case 'admin':
        return { id: 'user-2', name: 'Sophie Martin', email: 'admin@luxtrack.com' };
      case 'client':
        return { id: 'user-3', name: 'Jean Dupont', email: 'client@acme-corp.com' };
      default:
        return { id: 'guest', name: 'Utilisateur', email: 'user@luxtrack.com' };
    }
  };

  if (!userRole) {
    return (
      <SettingsProvider>
        <Login onLogin={handleLogin} />
      </SettingsProvider>
    );
  }

  const userInfo = getUserInfo();

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        if (userRole === 'super-admin') {
          return <SuperAdminDashboard onNavigate={handleNavigate} />;
        } else if (userRole === 'admin') {
          return <AdminDashboard onNavigate={handleNavigate} userId={userInfo.id} />;
        } else {
          return <ClientDashboard onNavigate={handleNavigate} userId={userInfo.id} />;
        }
      case 'project-detail':
        return <ProjectDetail onNavigate={handleNavigate} role={userRole} projectId={selectedProjectId} />;
      case 'email-templates':
        return <EmailTemplates onNavigate={handleNavigate} />;
      case 'users':
        return <UsersManagement onNavigate={handleNavigate} />;
      case 'projects':
        return <ProjectsManagement onNavigate={handleNavigate} userRole={userRole} userId={userInfo.id} />;
      case 'deliverables':
        return <DeliverablesManagement onNavigate={handleNavigate} userRole={userRole} />;
      case 'ai-documents':
        return <AIDocuments onNavigate={handleNavigate} userRole={userRole} />;
      case 'settings':
        return <Settings onNavigate={handleNavigate} />;
      case 'notifications':
        return <NotificationsHistory onNavigate={handleNavigate} userRole={userRole} />;
      case 'uploads':
        return <MyUploads onNavigate={handleNavigate} userId={userInfo.id} userRole={userRole} />;
      case 'account':
        return <Account onNavigate={handleNavigate} userId={userInfo.id} />;
      case 'help':
        return <Help onNavigate={handleNavigate} />;
      case 'trash':
        return <Trash onNavigate={handleNavigate} />;
      case 'collaborators':
        // Les collaborateurs sont gérés dans ProjectDetail, rediriger si pas de projectId
        if (!selectedProjectId) {
          toast.error('Veuillez sélectionner un projet');
          handleNavigate('projects');
          return <ProjectsManagement onNavigate={handleNavigate} userRole={userRole} userId={userInfo.id} />;
        }
        return <ProjectDetail onNavigate={handleNavigate} role={userRole} projectId={selectedProjectId} />;
      default:
        return <SuperAdminDashboard onNavigate={handleNavigate} />;
    }
  };

  return (
    <SettingsProvider>
      <NotificationProvider userId={userInfo.id}>
        <div className="flex h-screen" style={{ backgroundColor: 'var(--background-color, #f9fafb)' }}>
          {/* Toast Notifications */}
          <Toaster position="top-right" richColors />
          
          {/* Sidebar */}
          <Sidebar
            role={userRole}
            currentPage={currentPage}
            onNavigate={handleNavigate}
            onLogout={handleLogout}
          />

          {/* Main Content */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Header */}
            <Header
              userName={userInfo.name}
              userEmail={userInfo.email}
              onOpenChat={() => setIsChatOpen(true)}
              onNavigate={handleNavigate}
            />

            {/* Page Content */}
            <main className="flex-1 overflow-y-auto p-6">
              <div className="max-w-7xl mx-auto">
                {renderPage()}
              </div>
            </main>
          </div>

          {/* Chatbot */}
          <Chatbot isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />

          {/* Floating Chat Button (Mobile) */}
          {!isChatOpen && (
            <button
              onClick={() => setIsChatOpen(true)}
              className="md:hidden fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-br from-[#FF6B35] to-[#FF8C5A] text-white rounded-full shadow-2xl flex items-center justify-center hover:shadow-3xl transition-all z-40 animate-bounce"
            >
              <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </button>
          )}
        </div>
      </NotificationProvider>
    </SettingsProvider>
  );
}

export default App;