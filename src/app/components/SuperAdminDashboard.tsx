import { BarChart3, Users, FolderKanban, FileText, TrendingUp, AlertCircle, Clock, CheckCircle2, XCircle, ArrowUp, ArrowDown, Brain } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { Progress } from '@/app/components/ui/progress';
import { useEffect, useState } from 'react';
import {
  getProjects,
  getUsers,
  getAllDeliverables,
  Project,
  User,
  Deliverable,
} from '@/lib/local-db';
import { DeliverableWithAnalysis } from '@/app/components/DeliverableWithAnalysis';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

interface SuperAdminDashboardProps {
  onNavigate: (page: string, projectId?: string) => void;
}

export function SuperAdminDashboard({ onNavigate }: SuperAdminDashboardProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [deliverables, setDeliverables] = useState<Deliverable[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [projectsData, usersData, deliverablesData] = await Promise.all([
        getProjects(),
        getUsers(),
        getAllDeliverables(),
      ]);
      setProjects(projectsData);
      setUsers(usersData);
      setDeliverables(deliverablesData);
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calcul des statistiques
  const activeProjects = projects.filter((p) => p.status === 'active');
  const completedProjects = projects.filter((p) => p.status === 'completed');
  const pendingDeliverables = deliverables.filter((d) => d.status === 'pending');
  const lateDeliverables = deliverables.filter((d) => d.status === 'late');
  const onTimeDeliverables = deliverables.filter((d) => d.status === 'on-time');
  
  const stats = [
    {
      title: 'Projets Actifs',
      value: activeProjects.length,
      total: projects.length,
      change: '+12%',
      trend: 'up',
      icon: FolderKanban,
      bgGradient: 'from-blue-500 to-blue-600',
      textColor: 'text-blue-600',
      bgLight: 'bg-blue-50',
    },
    {
      title: 'Utilisateurs',
      value: users.length,
      total: users.filter(u => u.role !== 'super-admin').length,
      change: '+8%',
      trend: 'up',
      icon: Users,
      bgGradient: 'from-green-500 to-green-600',
      textColor: 'text-green-600',
      bgLight: 'bg-green-50',
    },
    {
      title: 'Livrables en Attente',
      value: pendingDeliverables.length,
      total: deliverables.length,
      change: '-5%',
      trend: 'down',
      icon: Clock,
      bgGradient: 'from-orange-500 to-orange-600',
      textColor: 'text-orange-600',
      bgLight: 'bg-orange-50',
    },
    {
      title: 'En Retard',
      value: lateDeliverables.length,
      total: deliverables.length,
      change: lateDeliverables.length > 0 ? 'Action requise' : 'Tout OK',
      trend: lateDeliverables.length > 0 ? 'up' : 'down',
      icon: AlertCircle,
      bgGradient: 'from-red-500 to-red-600',
      textColor: 'text-red-600',
      bgLight: 'bg-red-50',
    },
  ];

  // Projets récents
  const recentProjects = projects.slice(0, 4);

  // Livrables urgents
  const upcomingDeliverables = deliverables
    .filter((d) => d.status === 'pending')
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 5);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#0066CC] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#6C757D] font-medium">Chargement du tableau de bord...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-[#003366]">Tableau de bord</h1>
          <p className="text-[#6C757D] mt-2">Vue d'ensemble de la plateforme LuxTrack</p>
        </div>
        <Button
          onClick={() => onNavigate('projects')}
          className="bg-gradient-to-r from-[#FF6B35] to-[#FF8C5A] hover:from-[#FF8C5A] hover:to-[#FF6B35] text-white shadow-lg hover:shadow-xl transition-all"
        >
          <FolderKanban className="w-4 h-4 mr-2" />
          Nouveau Projet
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-all overflow-hidden group">
              <CardContent className="p-0">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${stat.bgGradient} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${stat.bgLight}`}>
                      {stat.trend === 'up' ? (
                        <ArrowUp className={`w-3 h-3 ${stat.textColor}`} />
                      ) : (
                        <ArrowDown className={`w-3 h-3 ${stat.textColor}`} />
                      )}
                      <span className={`text-xs font-semibold ${stat.textColor}`}>{stat.change}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#6C757D] mb-1">{stat.title}</p>
                    <div className="flex items-baseline gap-2">
                      <p className="text-3xl font-bold text-[#212529]">{stat.value}</p>
                      {typeof stat.total === 'number' && (
                        <p className="text-sm text-[#ADB5BD]">/ {stat.total}</p>
                      )}
                    </div>
                  </div>
                </div>
                <div className={`h-1.5 bg-gradient-to-r ${stat.bgGradient}`}></div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Projets Récents */}
        <Card className="lg:col-span-2 border-0 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-[#003366] to-[#0066CC] text-white">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-white">Projets Récents</CardTitle>
                <CardDescription className="text-blue-100">Derniers projets ajoutés</CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate('projects')}
                className="text-white hover:bg-white/20"
              >
                Voir tout
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {recentProjects.length === 0 ? (
              <div className="text-center py-8 text-[#ADB5BD]">
                <FolderKanban className="w-12 h-12 mx-auto mb-3 text-[#DEE2E6]" />
                <p className="text-sm">Aucun projet disponible</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentProjects.map((project) => (
                  <div
                    key={project.id}
                    onClick={() => onNavigate('project-detail', project.id)}
                    className="flex items-center justify-between p-4 bg-[#F8F9FA] rounded-lg hover:bg-[#E9ECEF] cursor-pointer transition-all group border border-[#DEE2E6]"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#0066CC] to-[#3399FF] flex items-center justify-center group-hover:scale-110 transition-transform">
                        <FolderKanban className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-[#212529] group-hover:text-[#0066CC] transition-colors">{project.name}</p>
                        <p className="text-xs text-[#6C757D]">
                          Créé {formatDistanceToNow(new Date(project.createdAt), { addSuffix: true, locale: fr })}
                        </p>
                      </div>
                    </div>
                    <Badge
                      className={`
                        ${project.status === 'active' ? 'bg-green-100 text-green-700 hover:bg-green-100' : ''}
                        ${project.status === 'completed' ? 'bg-blue-100 text-blue-700 hover:bg-blue-100' : ''}
                        ${project.status === 'on-hold' ? 'bg-orange-100 text-orange-700 hover:bg-orange-100' : ''}
                      `}
                    >
                      {project.status === 'active' ? 'Actif' : project.status === 'completed' ? 'Terminé' : 'En pause'}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Livrables Urgents */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-[#FF6B35] to-[#FF8C5A] text-white">
            <CardTitle className="text-white">Livrables Urgents</CardTitle>
            <CardDescription className="text-orange-100">Échéances à venir</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            {upcomingDeliverables.length === 0 ? (
              <div className="text-center py-8 text-[#ADB5BD]">
                <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-[#28A745]" />
                <p className="text-sm font-medium">Tout est à jour !</p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingDeliverables.map((deliverable) => {
                  const daysUntilDeadline = Math.ceil(
                    (new Date(deliverable.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
                  );
                  const isUrgent = daysUntilDeadline <= 3;

                  return (
                    <div
                      key={deliverable.id}
                      className={`p-3 rounded-lg border transition-all ${
                        isUrgent 
                          ? 'bg-red-50 border-red-200' 
                          : 'bg-[#F8F9FA] border-[#DEE2E6]'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <p className="text-sm font-semibold text-[#212529] line-clamp-1">{deliverable.name}</p>
                        {isUrgent && (
                          <Badge className="bg-red-500 hover:bg-red-500 text-white text-xs">
                            Urgent
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-[#6C757D]">
                        <Clock className="w-3.5 h-3.5" />
                        <span>
                          {daysUntilDeadline > 0
                            ? `Dans ${daysUntilDeadline} jour${daysUntilDeadline > 1 ? 's' : ''}`
                            : 'Aujourd\'hui'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Performance Overview */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-[#003366] to-[#0066CC] text-white">
          <CardTitle className="text-white">Aperçu des Performances</CardTitle>
          <CardDescription className="text-blue-100">État général de la plateforme</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Taux de complétion */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold text-[#495057]">Taux de complétion</p>
                <p className="text-2xl font-bold text-[#0066CC]">
                  {projects.length > 0 ? Math.round((completedProjects.length / projects.length) * 100) : 0}%
                </p>
              </div>
              <Progress
                value={projects.length > 0 ? (completedProjects.length / projects.length) * 100 : 0}
                className="h-3 bg-[#E9ECEF]"
              />
              <p className="text-xs text-[#6C757D] mt-2">
                {completedProjects.length} projets complétés sur {projects.length}
              </p>
            </div>

            {/* Livrables à l'heure */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold text-[#495057]">Livrables à l'heure</p>
                <p className="text-2xl font-bold text-[#28A745]">
                  {deliverables.length > 0 ? Math.round((onTimeDeliverables.length / deliverables.length) * 100) : 0}%
                </p>
              </div>
              <Progress
                value={deliverables.length > 0 ? (onTimeDeliverables.length / deliverables.length) * 100 : 0}
                className="h-3 bg-[#E9ECEF]"
              />
              <p className="text-xs text-[#6C757D] mt-2">
                {onTimeDeliverables.length} livrables livrés à temps
              </p>
            </div>

            {/* Retards */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold text-[#495057]">Retards</p>
                <p className="text-2xl font-bold text-[#DC3545]">
                  {deliverables.length > 0 ? Math.round((lateDeliverables.length / deliverables.length) * 100) : 0}%
                </p>
              </div>
              <Progress
                value={deliverables.length > 0 ? (lateDeliverables.length / deliverables.length) * 100 : 0}
                className="h-3 bg-[#E9ECEF]"
              />
              <p className="text-xs text-[#6C757D] mt-2">
                {lateDeliverables.length} livrables en retard
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}