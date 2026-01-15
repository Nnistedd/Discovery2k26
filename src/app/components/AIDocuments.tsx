import { useState, useEffect } from 'react';
import { Brain, Search, Filter, Download, FileText, ChevronDown } from 'lucide-react';
import { getAllDeliverables, getProjects, getUsers, type Deliverable, type Project, type User } from '@/lib/local-db';
import { DeliverableWithAnalysis } from '@/app/components/DeliverableWithAnalysis';
import { toast } from 'sonner';

interface AIDocumentsProps {
  onNavigate: (page: string) => void;
  userRole: 'super-admin' | 'admin' | 'client';
}

export function AIDocuments({ onNavigate, userRole }: AIDocumentsProps) {
  const [deliverables, setDeliverables] = useState<Deliverable[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [projectFilter, setProjectFilter] = useState<string>('all');

  useEffect(() => {
    // Vérifier les permissions
    if (userRole === 'client') {
      toast.error('Accès réservé aux administrateurs');
      onNavigate('dashboard');
      return;
    }

    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [deliverablesData, projectsData, usersData] = await Promise.all([
        getAllDeliverables(),
        getProjects(),
        getUsers(),
      ]);

      // Ne garder que les livrables avec analyse IA
      const deliverablesWithAI = deliverablesData.filter(d => d.aiAnalysis);
      
      setDeliverables(deliverablesWithAI);
      setProjects(projectsData);
      setUsers(usersData);
    } catch (error: any) {
      console.error('Erreur chargement:', error);
      toast.error(error.message || 'Impossible de charger les données');
    } finally {
      setLoading(false);
    }
  }

  const filteredDeliverables = deliverables.filter(deliverable => {
    const matchesSearch = deliverable.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      deliverable.fileName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      deliverable.aiAnalysis?.summary.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = typeFilter === 'all' || deliverable.aiAnalysis?.documentType === typeFilter;
    const matchesProject = projectFilter === 'all' || deliverable.projectId === projectFilter;
    
    return matchesSearch && matchesType && matchesProject;
  });

  // Statistiques des types de documents
  const docTypeStats = {
    financial: deliverables.filter(d => d.aiAnalysis?.documentType === 'financial').length,
    technical: deliverables.filter(d => d.aiAnalysis?.documentType === 'technical').length,
    administrative: deliverables.filter(d => d.aiAnalysis?.documentType === 'administrative').length,
    other: deliverables.filter(d => d.aiAnalysis?.documentType === 'other').length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Chargement des documents analysés...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-purple-100 dark:bg-purple-900/40 rounded-lg">
              <Brain className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-100">
                Documents Analysés par IA
              </h1>
              <p className="text-slate-500 dark:text-slate-400 mt-1">
                Vue complète des fichiers uploadés avec résumés automatiques
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-lg border border-green-200 dark:border-green-800 p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">💰</span>
            <div className="text-sm font-medium text-green-800 dark:text-green-200">Financier</div>
          </div>
          <div className="text-3xl font-bold text-green-900 dark:text-green-100">{docTypeStats.financial}</div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg border border-blue-200 dark:border-blue-800 p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">🔧</span>
            <div className="text-sm font-medium text-blue-800 dark:text-blue-200">Technique</div>
          </div>
          <div className="text-3xl font-bold text-blue-900 dark:text-blue-100">{docTypeStats.technical}</div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-lg border border-purple-200 dark:border-purple-800 p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">📋</span>
            <div className="text-sm font-medium text-purple-800 dark:text-purple-200">Administratif</div>
          </div>
          <div className="text-3xl font-bold text-purple-900 dark:text-purple-100">{docTypeStats.administrative}</div>
        </div>

        <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900/20 dark:to-slate-800/20 rounded-lg border border-slate-200 dark:border-slate-700 p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">📄</span>
            <div className="text-sm font-medium text-slate-800 dark:text-slate-200">Autre</div>
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-slate-100">{docTypeStats.other}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Rechercher par nom, fichier ou résumé..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
          >
            <option value="all">Tous les types</option>
            <option value="financial">💰 Financier</option>
            <option value="technical">🔧 Technique</option>
            <option value="administrative">📋 Administratif</option>
            <option value="other">📄 Autre</option>
          </select>

          {/* Project Filter */}
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
          >
            <option value="all">Tous les projets</option>
            {projects.map(project => (
              <option key={project.id} value={project.id}>{project.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Results */}
      {filteredDeliverables.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
          <Brain className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
            Aucun document analysé
          </h3>
          <p className="text-slate-500 dark:text-slate-400">
            {deliverables.length === 0 
              ? "Les documents uploadés avec analyse IA apparaîtront ici"
              : "Aucun document ne correspond à vos critères de recherche"}
          </p>
          {searchTerm && (
            <button
              onClick={() => {
                setSearchTerm('');
                setTypeFilter('all');
                setProjectFilter('all');
              }}
              className="mt-4 px-4 py-2 text-sm text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300"
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {filteredDeliverables.length} document{filteredDeliverables.length > 1 ? 's' : ''} trouvé{filteredDeliverables.length > 1 ? 's' : ''}
            </p>
          </div>

          {filteredDeliverables.map((deliverable) => {
            const project = projects.find(p => p.id === deliverable.projectId);
            const responsible = users.find(u => u.id === deliverable.responsibleId);
            
            return (
              <DeliverableWithAnalysis
                key={deliverable.id}
                deliverable={deliverable}
                projectName={project?.name}
                responsibleName={responsible?.name}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
