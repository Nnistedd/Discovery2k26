import { FolderKanban, Upload, CheckCircle, AlertTriangle, Clock, FileText } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { Progress } from '@/app/components/ui/progress';
import { useEffect, useState } from 'react';
import {
  getProjects,
  getAllDeliverables,
  Project,
  Deliverable,
  getUsers,
  User,
} from '@/lib/local-db';
import { filterProjectsByPermissions } from '@/lib/permissions';

interface ClientDashboardProps {
  onNavigate: (page: string, projectId?: string) => void;
  userId: string;
}

export function ClientDashboard({ onNavigate, userId }: ClientDashboardProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [deliverables, setDeliverables] = useState<Deliverable[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [userId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [projectsData, deliverablesData, usersData] = await Promise.all([
        getProjects(),
        getAllDeliverables(),
        getUsers(),
      ]);

      // Récupérer l'utilisateur actuel
      const currentUser: User = usersData.find((u) => u.id === userId) || {
        id: userId,
        name: '',
        email: '',
        role: 'client',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Filtrer les projets où le client a accès
      const myProjects = await filterProjectsByPermissions(currentUser, projectsData);
      const myProjectIds = myProjects.map((p) => p.id);
      
      // Filtrer les livrables assignés à ce client dans ses projets
      const myDeliverables = deliverablesData.filter(
        (d) => myProjectIds.includes(d.projectId) && d.responsibleId === userId
      );

      setProjects(myProjects);
      setDeliverables(myDeliverables);
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calcul des statistiques
  const pendingDeliverables = deliverables.filter((d) => d.status === 'pending');
  const onTimeDeliverables = deliverables.filter((d) => d.status === 'on-time');
  const lateDeliverables = deliverables.filter((d) => d.status === 'late');

  const stats = [
    { title: 'Projets assignés', value: projects.length.toString(), icon: FolderKanban, color: 'blue' as const },
    { title: 'À uploader', value: pendingDeliverables.length.toString(), icon: Upload, color: 'orange' as const },
    { title: 'Envoyés à temps', value: onTimeDeliverables.length.toString(), icon: CheckCircle, color: 'green' as const },
    { title: 'Envoyés en retard', value: lateDeliverables.length.toString(), icon: AlertTriangle, color: 'red' as const },
  ];

  // Livrables urgents (à venir dans les 14 jours)
  const urgentDeliverables = deliverables
    .filter((d) => d.status === 'pending')
    .map((d) => {
      const daysLeft = Math.ceil((new Date(d.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      return { ...d, daysLeft };
    })
    .filter((d) => d.daysLeft <= 14)
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, 4);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Chargement du dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Dashboard Client</h1>
          <p className="text-slate-500 mt-1">Consultez vos projets et uploadez vos fichiers</p>
        </div>
        <Button onClick={() => onNavigate('projects')} className="bg-blue-600 hover:bg-blue-700">
          <FolderKanban className="w-4 h-4 mr-2" />
          Mes projets
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const colorClasses = {
            blue: 'bg-blue-100 text-blue-600',
            green: 'bg-green-100 text-green-600',
            orange: 'bg-orange-100 text-orange-600',
            red: 'bg-red-100 text-red-600',
          };
          return (
            <Card key={stat.title}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{stat.title}</p>
                    <p className="text-3xl font-semibold mt-2">{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorClasses[stat.color]}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* My Projects */}
      <Card>
        <CardHeader>
          <CardTitle>Mes projets</CardTitle>
          <CardDescription>
            {projects.length === 0 ? 'Aucun projet assigné' : `${projects.length} projet(s) actif(s)`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {projects.length === 0 ? (
            <div className="text-center py-8">
              <FolderKanban className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">Aucun projet ne vous est assigné pour le moment</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((project) => {
                const projectDeliverables = deliverables.filter((d) => d.projectId === project.id);
                const pending = projectDeliverables.filter((d) => d.status === 'pending').length;
                const uploaded = projectDeliverables.filter((d) => d.status === 'on-time' || d.status === 'late').length;
                const progress = projectDeliverables.length > 0
                  ? Math.round((uploaded / projectDeliverables.length) * 100)
                  : 0;

                return (
                  <div
                    key={project.id}
                    className="border border-slate-200 rounded-lg p-4 hover:bg-slate-50 transition-colors cursor-pointer"
                    onClick={() => onNavigate('project-detail', project.id)}
                  >
                    <h3 className="font-medium text-slate-900 mb-1">{project.name}</h3>
                    <p className="text-xs text-slate-500 mb-3 line-clamp-2">{project.description}</p>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <div className="flex items-center space-x-3">
                        <span className="text-orange-600">
                          <Clock className="w-3 h-3 inline mr-1" />
                          {pending}
                        </span>
                        <span className="text-green-600">
                          <CheckCircle className="w-3 h-3 inline mr-1" />
                          {uploaded}
                        </span>
                      </div>
                      <span className="font-medium text-slate-600">{progress}%</span>
                    </div>
                    <Progress value={progress} className="h-1.5" />
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Urgent Deliverables */}
      <Card>
        <CardHeader>
          <CardTitle>Fichiers à uploader en priorité</CardTitle>
          <CardDescription>
            {urgentDeliverables.length === 0 ? 'Aucune deadline urgente' : 'Deadlines à venir'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {urgentDeliverables.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">Aucun fichier urgent à uploader</p>
            </div>
          ) : (
            <div className="space-y-3">
              {urgentDeliverables.map((deliverable) => {
                const project = projects.find((p) => p.id === deliverable.projectId);

                return (
                  <div
                    key={deliverable.id}
                    className="border border-slate-200 rounded-lg p-4 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex-1">
                        <h4 className="font-medium text-slate-900 text-sm">{deliverable.name}</h4>
                        <p className="text-xs text-slate-500 mt-1">{project?.name || 'Projet inconnu'}</p>
                      </div>
                      <Badge
                        variant="outline"
                        className={
                          deliverable.daysLeft <= 3
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : deliverable.daysLeft <= 7
                            ? 'bg-orange-50 text-orange-700 border-orange-200'
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                        }
                      >
                        {deliverable.daysLeft <= 0
                          ? 'Urgent'
                          : deliverable.daysLeft === 1
                          ? 'Demain'
                          : `${deliverable.daysLeft} jours`}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-xs text-slate-600">
                        <span>Format : {deliverable.format}</span>
                        <span>
                          Deadline : {new Date(deliverable.deadline).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </span>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNavigate('deliverables');
                        }}
                      >
                        <Upload className="w-3 h-3 mr-1" />
                        Uploader
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}