import { FolderKanban, FileText, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { Progress } from '@/app/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/app/components/ui/table';
import { useEffect, useState } from 'react';
import {
  getProjects,
  getUsers,
  getAllDeliverables,
  Project,
  User,
  Deliverable,
} from '@/lib/local-db';
import { filterProjectsByPermissions } from '@/lib/permissions';

interface AdminDashboardProps {
  onNavigate: (page: string, projectId?: string) => void;
  userId: string;
}

export function AdminDashboard({ onNavigate, userId }: AdminDashboardProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [deliverables, setDeliverables] = useState<Deliverable[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [userId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [projectsData, usersData, deliverablesData] = await Promise.all([
        getProjects(),
        getUsers(),
        getAllDeliverables(),
      ]);

      // Récupérer l'utilisateur actuel
      const currentUser: User = usersData.find((u) => u.id === userId) || {
        id: userId,
        name: '',
        email: '',
        role: 'admin',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Filtrer les projets selon les permissions (inclut les participants ET les invitations)
      const myProjects = await filterProjectsByPermissions(currentUser, projectsData);
      const myProjectIds = myProjects.map((p) => p.id);
      
      // Filtrer les livrables des projets de cet admin
      const myDeliverables = deliverablesData.filter((d) => myProjectIds.includes(d.projectId));

      setProjects(myProjects);
      setUsers(usersData);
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
    { title: 'Mes projets', value: projects.length.toString(), icon: FolderKanban, color: 'blue' as const },
    { title: 'En attente', value: pendingDeliverables.length.toString(), icon: Clock, color: 'orange' as const },
    { title: 'Reçus à temps', value: onTimeDeliverables.length.toString(), icon: CheckCircle, color: 'green' as const },
    { title: 'Reçus en retard', value: lateDeliverables.length.toString(), icon: AlertTriangle, color: 'red' as const },
  ];

  const recentDeliverables = deliverables
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">En attente</Badge>;
      case 'on-time':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Reçu à temps</Badge>;
      case 'late':
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Reçu en retard</Badge>;
      default:
        return <Badge variant="outline">-</Badge>;
    }
  };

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
          <h1 className="text-3xl font-semibold text-slate-900">Dashboard Admin</h1>
          <p className="text-slate-500 mt-1">Gérez vos projets et suivez les livrables</p>
        </div>
        <Button onClick={() => onNavigate('projects')} className="bg-blue-600 hover:bg-blue-700">
          <FolderKanban className="w-4 h-4 mr-2" />
          Voir mes projets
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
            {projects.length === 0 ? 'Aucun projet assigné' : `${projects.length} projet(s) dont vous êtes responsable`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {projects.length === 0 ? (
            <div className="text-center py-8">
              <FolderKanban className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">Aucun projet ne vous est assigné pour le moment</p>
            </div>
          ) : (
            <div className="space-y-4">
              {projects.map((project) => {
                const projectDeliverables = deliverables.filter((d) => d.projectId === project.id);
                const pending = projectDeliverables.filter((d) => d.status === 'pending').length;
                const onTime = projectDeliverables.filter((d) => d.status === 'on-time').length;
                const late = projectDeliverables.filter((d) => d.status === 'late').length;
                const completed = onTime + late;
                const progress = projectDeliverables.length > 0
                  ? Math.round((completed / projectDeliverables.length) * 100)
                  : 0;

                return (
                  <div
                    key={project.id}
                    className="border border-slate-200 rounded-lg p-4 hover:bg-slate-50 transition-colors cursor-pointer"
                    onClick={() => onNavigate('project-detail', project.id)}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-medium text-slate-900">{project.name}</h3>
                      <span className="text-sm font-medium text-slate-600">{progress}%</span>
                    </div>
                    <Progress value={progress} className="h-2 mb-3" />
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex space-x-4">
                        {pending > 0 && (
                          <span className="text-orange-600">
                            <Clock className="w-4 h-4 inline mr-1" />
                            {pending} en attente
                          </span>
                        )}
                        {onTime > 0 && (
                          <span className="text-green-600">
                            <CheckCircle className="w-4 h-4 inline mr-1" />
                            {onTime} à temps
                          </span>
                        )}
                        {late > 0 && (
                          <span className="text-red-600">
                            <AlertTriangle className="w-4 h-4 inline mr-1" />
                            {late} en retard
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Deliverables Table */}
      <Card>
        <CardHeader>
          <CardTitle>Livrables récents</CardTitle>
          <CardDescription>Activité récente sur vos fichiers</CardDescription>
        </CardHeader>
        <CardContent>
          {recentDeliverables.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">Aucun livrable pour le moment</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Livrable</TableHead>
                  <TableHead>Projet</TableHead>
                  <TableHead>Responsable</TableHead>
                  <TableHead>Date limite</TableHead>
                  <TableHead>Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentDeliverables.map((deliverable) => {
                  const project = projects.find((p) => p.id === deliverable.projectId);
                  const responsible = users.find((u) => u.id === deliverable.responsibleId);

                  return (
                    <TableRow key={deliverable.id} className="cursor-pointer hover:bg-slate-50">
                      <TableCell className="font-medium">{deliverable.name}</TableCell>
                      <TableCell className="text-slate-600">{project?.name || 'Projet inconnu'}</TableCell>
                      <TableCell className="text-slate-600">{responsible?.name || 'Non assigné'}</TableCell>
                      <TableCell>
                        {new Date(deliverable.deadline).toLocaleDateString('fr-FR', { 
                          day: 'numeric', 
                          month: 'short', 
                          year: 'numeric' 
                        })}
                      </TableCell>
                      <TableCell>{getStatusBadge(deliverable.status)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}