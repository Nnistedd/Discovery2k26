import { useState, useEffect } from 'react';
import { ArrowLeft, Upload, Download, CheckCircle, Clock, AlertTriangle, Calendar, FileText, Users, Settings, Info, FolderOpen, User, Trash2, Archive } from 'lucide-react';
import { ProjectCollaborators } from '@/app/components/ProjectCollaborators';
import { getUsers, getProject, getDeliverables, getSectors, updateProject, deleteProject } from '@/lib/local-db';
import { downloadStoredFile } from '@/lib/file-storage';
import { toast } from 'sonner';
import { Button } from '@/app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Textarea } from '@/app/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Badge } from '@/app/components/ui/badge';
import { Progress } from '@/app/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/app/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/app/components/ui/dialog';

interface ProjectDetailProps {
  onNavigate: (page: string) => void;
  role: 'super-admin' | 'admin' | 'client';
  currentUser?: {
    id: string;
    name: string;
    email: string;
    role: 'super-admin' | 'admin' | 'client';
  };
  projectId?: string;
}

export function ProjectDetail({ onNavigate, role, currentUser, projectId }: ProjectDetailProps) {
  const [selectedTab, setSelectedTab] = useState('overview');
  const [project, setProject] = useState<any>(null);
  const [deliverables, setDeliverables] = useState<any[]>([]);
  const [filteredDeliverables, setFilteredDeliverables] = useState<any[]>([]);
  const [deliverableFilter, setDeliverableFilter] = useState<'all' | 'pending' | 'on-time' | 'late'>('all');
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [sectors, setSectors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // États pour le formulaire de modification
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    sectorId: '',
    status: 'active' as 'active' | 'completed' | 'on-hold',
  });
  const [isSaving, setIsSaving] = useState(false);

  // États pour les dialogues
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showArchiveDialog, setShowArchiveDialog] = useState(false);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [selectedDeliverable, setSelectedDeliverable] = useState<any>(null);
  
  // Mock current user si non fourni
  const user = currentUser || {
    id: '1',
    name: 'Sophie Martin',
    email: 'sophie.martin@luxtrack.com',
    role: role
  };

  // Charger les données du projet
  useEffect(() => {
    async function loadProjectData() {
      setLoading(true);
      try {
        // Charger le projet
        const projectData = await getProject(projectId || 'proj-1');
        if (!projectData) {
          console.error('Projet non trouvé');
          setLoading(false);
          return;
        }
        setProject(projectData);
        setFormData({
          name: projectData.name,
          description: projectData.description,
          startDate: projectData.startDate,
          endDate: projectData.endDate,
          sectorId: projectData.sectorId,
          status: projectData.status,
        });

        // Charger les livrables du projet
        const deliverablesData = await getDeliverables(projectData.id);
        setDeliverables(deliverablesData);
        setFilteredDeliverables(deliverablesData);

        // Charger tous les utilisateurs
        const usersData = await getUsers();
        setAllUsers(usersData);

        // Charger les secteurs
        const sectorsData = await getSectors();
        setSectors(sectorsData);
      } catch (error) {
        console.error('Erreur lors du chargement du projet:', error);
        toast.error('Erreur lors du chargement du projet');
      } finally {
        setLoading(false);
      }
    }

    loadProjectData();
  }, [projectId]);

  // Filtrer les livrables
  useEffect(() => {
    if (deliverableFilter === 'all') {
      setFilteredDeliverables(deliverables);
    } else {
      setFilteredDeliverables(deliverables.filter(d => d.status === deliverableFilter));
    }
  }, [deliverableFilter, deliverables]);

  // Sauvegarder les modifications
  const handleSaveChanges = async () => {
    if (role !== 'super-admin') {
      toast.error('Vous n\'avez pas les permissions nécessaires');
      return;
    }

    setIsSaving(true);
    try {
      await updateProject(project.id, formData);
      const updatedProject = await getProject(project.id);
      setProject(updatedProject);
      toast.success('Projet mis à jour avec succès');
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
      toast.error('Erreur lors de la mise à jour du projet');
    } finally {
      setIsSaving(false);
    }
  };

  // Archiver le projet
  const handleArchiveProject = async () => {
    if (role !== 'super-admin') {
      toast.error('Vous n\'avez pas les permissions nécessaires');
      return;
    }

    try {
      // Marquer le projet comme archivé en changeant son statut
      await updateProject(project.id, { status: 'completed' });
      toast.success('Projet archivé avec succès');
      setShowArchiveDialog(false);
      setTimeout(() => {
        onNavigate('dashboard');
      }, 1000);
    } catch (error) {
      console.error('Erreur lors de l\'archivage:', error);
      toast.error('Erreur lors de l\'archivage du projet');
    }
  };

  // Supprimer le projet
  const handleDeleteProject = async () => {
    if (role !== 'super-admin') {
      toast.error('Vous n\'avez pas les permissions nécessaires');
      return;
    }

    try {
      await deleteProject(project.id);
      toast.success('Projet supprimé avec succès');
      setShowDeleteDialog(false);
      setTimeout(() => {
        onNavigate('dashboard');
      }, 1000);
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      toast.error('Erreur lors de la suppression du projet');
    }
  };

  // Simuler l'upload d'un fichier
  const handleUploadFile = (deliverableId: string) => {
    setSelectedDeliverable(deliverables.find(d => d.id === deliverableId));
    setShowUploadDialog(true);
  };

  // Confirmer l'upload
  const handleConfirmUpload = () => {
    toast.success('Fichier uploadé avec succès');
    setShowUploadDialog(false);
    setSelectedDeliverable(null);
    // Ici, on pourrait recharger les livrables
  };

  // Télécharger un fichier
  const handleDownloadFile = (fileUrl: string, fileName: string) => {
    try {
      const link = document.createElement('a');
      link.href = fileUrl;
      link.download = fileName;
      link.click();
      toast.success(`📥 Téléchargement de "${fileName}" démarré`);
    } catch (error) {
      console.error('Erreur téléchargement:', error);
      toast.error('Erreur lors du téléchargement');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Chargement du projet...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => onNavigate('dashboard')} className="mb-2">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Retour au dashboard
        </Button>
        <Card>
          <CardContent className="p-12 text-center">
            <AlertTriangle className="w-16 h-16 text-orange-500 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-2">Projet non trouvé</h2>
            <p className="text-slate-600">Le projet demandé n'existe pas ou a été supprimé.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Calculer les statistiques des livrables
  const pendingCount = deliverables.filter(d => d.status === 'pending').length;
  const onTimeCount = deliverables.filter(d => d.status === 'on-time').length;
  const lateCount = deliverables.filter(d => d.status === 'late').length;

  // Calculer la progression basée sur les livrables
  const totalDeliverables = deliverables.length;
  const completedDeliverables = onTimeCount + lateCount;
  const progress = totalDeliverables > 0 ? Math.round((completedDeliverables / totalDeliverables) * 100) : 0;

  // Récupérer les noms des utilisateurs participants
  const participantUsers = allUsers.filter(u => project.participants?.includes(u.id) || false);
  const adminUsers = participantUsers.filter(u => u.role === 'admin');
  const clientUsers = participantUsers.filter(u => u.role === 'client');
  const clientName = clientUsers.length > 0 ? clientUsers[0].name : 'Non assigné';

  // Récupérer le secteur du projet
  const projectSector = sectors.find(s => s.id === project.sectorId);

  // Créer la liste des fichiers uploadés à partir des livrables
  const files = deliverables
    .filter(d => d.fileName && d.fileUrl)
    .map(d => {
      const uploader = allUsers.find(u => u.id === d.responsibleId);
      const fileSize = d.aiAnalysis?.pageCount 
        ? `${d.aiAnalysis.pageCount} pages`
        : Math.random() > 0.5 ? `${(Math.random() * 10 + 1).toFixed(1)} MB` : `${(Math.random() * 1000 + 100).toFixed(0)} KB`;
      
      return {
        id: d.id,
        name: d.fileName || 'Sans nom',
        size: fileSize,
        uploadDate: d.uploadDate || d.updatedAt,
        uploadedBy: uploader?.name || 'Utilisateur inconnu',
        type: d.format,
        deliverableId: d.id,
        url: d.fileUrl
      };
    });
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
            <Clock className="w-3 h-3 mr-1" />
            En attente
          </Badge>
        );
      case 'on-time':
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            <CheckCircle className="w-3 h-3 mr-1" />
            Reçu à temps
          </Badge>
        );
      case 'late':
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Reçu en retard
          </Badge>
        );
      default:
        return null;
    }
  };

  const getDeadlineColor = (deadline: string, status: string) => {
    if (status !== 'pending') return 'text-slate-600';
    
    const daysUntil = Math.ceil((new Date(deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    if (daysUntil < 0) return 'text-red-600 font-semibold';
    if (daysUntil <= 7) return 'text-orange-600 font-semibold';
    return 'text-slate-600';
  };

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button variant="ghost" onClick={() => onNavigate('dashboard')} className="mb-2">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Retour au dashboard
      </Button>

      {/* Project Header */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg p-8 text-white">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-semibold">{project.name}</h1>
              {projectSector && (
                <Badge 
                  className="text-white border-white/30" 
                  style={{ backgroundColor: projectSector.color }}
                >
                  {projectSector.name}
                </Badge>
              )}
            </div>
            <p className="text-blue-100 mb-4">{project.description}</p>
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4" />
                <span>
                  {new Date(project.startDate).toLocaleDateString('fr-FR')} - 
                  {new Date(project.endDate).toLocaleDateString('fr-FR')}
                </span>
              </div>
              {role !== 'client' && (
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4" />
                  <span>Client : {clientName}</span>
                </div>
              )}
              {role === 'super-admin' && adminUsers.length > 0 && (
                <div className="flex items-center space-x-2">
                  <Users className="w-4 h-4" />
                  <span>Admins : {adminUsers.map(u => u.name).join(', ')}</span>
                </div>
              )}
            </div>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold mb-1">{progress}%</div>
            <p className="text-sm text-blue-100">Progression</p>
          </div>
        </div>
        <div className="mt-6">
          <Progress value={progress} className="h-2 bg-blue-800" />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">En attente</p>
                <p className="text-3xl font-semibold mt-2 text-orange-600">{pendingCount}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Reçus à temps</p>
                <p className="text-3xl font-semibold mt-2 text-green-600">{onTimeCount}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Reçus en retard</p>
                <p className="text-3xl font-semibold mt-2 text-red-600">{lateCount}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Card>
        <CardHeader>
          <CardTitle>Détails du projet</CardTitle>
          <CardDescription>
            Accédez à toutes les informations et la gestion du projet
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedTab} onValueChange={setSelectedTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="overview">
                <Info className="w-4 h-4 mr-2" />
                Vue d'ensemble
              </TabsTrigger>
              <TabsTrigger value="deliverables">
                <FileText className="w-4 h-4 mr-2" />
                Livrables ({deliverables.length})
              </TabsTrigger>
              <TabsTrigger value="files">
                <FolderOpen className="w-4 h-4 mr-2" />
                Fichiers ({files.length})
              </TabsTrigger>
              {role !== 'client' && (
                <TabsTrigger value="collaborators">
                  <Users className="w-4 h-4 mr-2" />
                  Collaborateurs
                </TabsTrigger>
              )}
              {role !== 'client' && (
                <TabsTrigger value="management">
                  <Settings className="w-4 h-4 mr-2" />
                  Gestion
                </TabsTrigger>
              )}
            </TabsList>

            {/* Vue d'ensemble Tab */}
            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Informations générales */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Informations générales</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-slate-500 mb-1">Description</p>
                      <p className="text-slate-900">{project.description}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500 mb-1">Période</p>
                      <p className="text-slate-900">
                        {new Date(project.startDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })} - {new Date(project.endDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                    {projectSector && (
                      <div>
                        <p className="text-sm text-slate-500 mb-1">Secteur</p>
                        <Badge style={{ backgroundColor: projectSector.color }} className="text-white">
                          {projectSector.name}
                        </Badge>
                      </div>
                    )}
                    {role !== 'client' && (
                      <div>
                        <p className="text-sm text-slate-500 mb-1">Client</p>
                        <p className="text-slate-900">{clientName}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-sm text-slate-500 mb-1">Statut</p>
                      <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                        {project.status === 'active' && 'Actif'}
                        {project.status === 'completed' && 'Complété'}
                        {project.status === 'on-hold' && 'En pause'}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                {/* Statistiques de progression */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Progression globale</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-slate-600">Avancement</span>
                        <span className="text-2xl font-semibold text-blue-600">{progress}%</span>
                      </div>
                      <Progress value={progress} className="h-2" />
                    </div>
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                          <span className="text-sm text-slate-600">En attente</span>
                        </div>
                        <span className="font-semibold text-slate-900">{pendingCount}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                          <span className="text-sm text-slate-600">Reçus à temps</span>
                        </div>
                        <span className="font-semibold text-slate-900">{onTimeCount}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                          <span className="text-sm text-slate-600">Reçus en retard</span>
                        </div>
                        <span className="font-semibold text-slate-900">{lateCount}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Équipe du projet */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Équipe du projet</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {adminUsers.map((admin) => (
                      <div key={admin.id} className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-slate-900">{admin.name}</p>
                          <p className="text-sm text-slate-500">{admin.email}</p>
                        </div>
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                          Administrateur
                        </Badge>
                      </div>
                    ))}
                    {clientUsers.map((client) => (
                      <div key={client.id} className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                        <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5 text-slate-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-slate-900">{client.name}</p>
                          <p className="text-sm text-slate-500">{client.email}</p>
                        </div>
                        <Badge variant="outline" className="bg-slate-50 text-slate-700 border-slate-200">
                          Client
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Livrables Tab */}
            <TabsContent value="deliverables" className="space-y-4">
              <div className="flex items-center space-x-2 mb-4">
                <Button
                  variant={deliverableFilter === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setDeliverableFilter('all')}
                  className={deliverableFilter === 'all' ? 'bg-blue-600 hover:bg-blue-700 text-white' : ''}
                >
                  Tous ({deliverables.length})
                </Button>
                <Button
                  variant={deliverableFilter === 'pending' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setDeliverableFilter('pending')}
                  className={deliverableFilter === 'pending' ? 'bg-blue-600 hover:bg-blue-700 text-white' : ''}
                >
                  En attente ({pendingCount})
                </Button>
                <Button
                  variant={deliverableFilter === 'on-time' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setDeliverableFilter('on-time')}
                  className={deliverableFilter === 'on-time' ? 'bg-blue-600 hover:bg-blue-700 text-white' : ''}
                >
                  Reçus à temps ({onTimeCount})
                </Button>
                <Button
                  variant={deliverableFilter === 'late' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setDeliverableFilter('late')}
                  className={deliverableFilter === 'late' ? 'bg-blue-600 hover:bg-blue-700 text-white' : ''}
                >
                  Reçus en retard ({lateCount})
                </Button>
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Livrable</TableHead>
                    <TableHead>Format</TableHead>
                    <TableHead>Date limite</TableHead>
                    {role !== 'client' && <TableHead>Responsable</TableHead>}
                    <TableHead>Statut</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDeliverables.map((deliverable) => {
                    const responsibleUser = allUsers.find(u => u.id === deliverable.responsibleId);
                    return (
                      <TableRow key={deliverable.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-slate-900">{deliverable.name}</p>
                            <p className="text-sm text-slate-500">{deliverable.description}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{deliverable.format}</Badge>
                        </TableCell>
                        <TableCell className={getDeadlineColor(deliverable.deadline, deliverable.status)}>
                          {new Date(deliverable.deadline).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </TableCell>
                        {role !== 'client' && (
                          <TableCell className="text-slate-600">
                            {responsibleUser?.name || 'Non assigné'}
                          </TableCell>
                        )}
                        <TableCell>{getStatusBadge(deliverable.status)}</TableCell>
                        <TableCell>
                          {deliverable.status === 'pending' && role !== 'super-admin' && (
                            <Button 
                              size="sm" 
                              className="bg-blue-600 hover:bg-blue-700"
                              onClick={() => handleUploadFile(deliverable.id)}
                            >
                              <Upload className="w-3 h-3 mr-1" />
                              Upload
                            </Button>
                          )}
                          {deliverable.fileUrl && (role === 'super-admin' || role === 'admin') && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={async () => {
                                const success = downloadStoredFile(deliverable.fileUrl);
                                if (success) {
                                  toast.success(`📥 Téléchargement de "${deliverable.fileName}" démarré`);
                                } else {
                                  toast.error('Fichier introuvable. Il a peut-être été supprimé.');
                                }
                              }}
                            >
                              <Download className="w-3 h-3 mr-1" />
                              Télécharger
                            </Button>
                          )}
                          {deliverable.fileUrl && deliverable.status !== 'pending' && role === 'client' && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={async () => {
                                const success = downloadStoredFile(deliverable.fileUrl);
                                if (success) {
                                  toast.success(`📥 Téléchargement de "${deliverable.fileName}" démarré`);
                                } else {
                                  toast.error('Fichier introuvable. Il a peut-être été supprimé.');
                                }
                              }}
                            >
                              <Download className="w-3 h-3 mr-1" />
                              Télécharger
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TabsContent>

            {/* Files Tab */}
            <TabsContent value="files" className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-slate-600">
                  {files.length} fichier(s) uploadé(s)
                </p>
                {role !== 'super-admin' && (
                  <Button 
                    className="bg-blue-600 hover:bg-blue-700"
                    onClick={() => toast.info('Fonctionnalité d\'upload de fichier générique à venir')}
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Uploader un fichier
                  </Button>
                )}
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nom du fichier</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Taille</TableHead>
                    <TableHead>Date d'upload</TableHead>
                    {role !== 'client' && <TableHead>Uploadé par</TableHead>}
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {files.map((file) => (
                    <TableRow key={file.id}>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <FileText className="w-4 h-4 text-slate-400" />
                          <span className="font-medium text-slate-900">{file.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{file.type}</Badge>
                      </TableCell>
                      <TableCell className="text-slate-600">{file.size}</TableCell>
                      <TableCell className="text-slate-600">
                        {new Date(file.uploadDate).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </TableCell>
                      {role !== 'client' && (
                        <TableCell className="text-slate-600">{file.uploadedBy}</TableCell>
                      )}
                      <TableCell>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleDownloadFile(file.url, file.name)}
                        >
                          <Download className="w-3 h-3 mr-1" />
                          Télécharger
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>

            {/* Collaborators Tab */}
            <TabsContent value="collaborators" className="mt-0">
              <ProjectCollaborators
                project={project}
                currentUser={user}
                allUsers={allUsers}
              />
            </TabsContent>

            {/* Management Tab */}
            <TabsContent value="management" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Paramètres du projet</CardTitle>
                  <CardDescription>
                    Gérez les paramètres et configurations du projet
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="project-name" className="text-sm font-medium text-slate-700 mb-2">
                      Nom du projet
                    </Label>
                    <Input
                      id="project-name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      disabled={role === 'admin'}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="project-description" className="text-sm font-medium text-slate-700 mb-2">
                      Description
                    </Label>
                    <Textarea
                      id="project-description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={3}
                      disabled={role === 'admin'}
                      className="mt-2"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="start-date" className="text-sm font-medium text-slate-700 mb-2">
                        Date de début
                      </Label>
                      <Input
                        id="start-date"
                        type="date"
                        value={formData.startDate}
                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                        disabled={role === 'admin'}
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label htmlFor="end-date" className="text-sm font-medium text-slate-700 mb-2">
                        Date de fin
                      </Label>
                      <Input
                        id="end-date"
                        type="date"
                        value={formData.endDate}
                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                        disabled={role === 'admin'}
                        className="mt-2"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="sector" className="text-sm font-medium text-slate-700 mb-2">
                      Secteur
                    </Label>
                    <Select 
                      value={formData.sectorId} 
                      onValueChange={(value) => setFormData({ ...formData, sectorId: value })}
                      disabled={role === 'admin'}
                    >
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="Sélectionner un secteur" />
                      </SelectTrigger>
                      <SelectContent>
                        {sectors.map((sector) => (
                          <SelectItem key={sector.id} value={sector.id}>
                            {sector.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="status" className="text-sm font-medium text-slate-700 mb-2">
                      Statut
                    </Label>
                    <Select 
                      value={formData.status} 
                      onValueChange={(value: 'active' | 'completed' | 'on-hold') => setFormData({ ...formData, status: value })}
                      disabled={role === 'admin'}
                    >
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="Sélectionner un statut" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Actif</SelectItem>
                        <SelectItem value="completed">Complété</SelectItem>
                        <SelectItem value="on-hold">En pause</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {role === 'super-admin' && (
                    <div className="pt-4 border-t">
                      <Button 
                        className="bg-blue-600 hover:bg-blue-700"
                        onClick={handleSaveChanges}
                        disabled={isSaving}
                      >
                        {isSaving ? 'Enregistrement...' : 'Enregistrer les modifications'}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {role === 'super-admin' && (
                <Card className="border-red-200">
                  <CardHeader>
                    <CardTitle className="text-lg text-red-600">Zone de danger</CardTitle>
                    <CardDescription>
                      Actions irréversibles sur le projet
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
                      <div>
                        <p className="font-medium text-slate-900">Archiver le projet</p>
                        <p className="text-sm text-slate-600">Le projet ne sera plus visible dans la liste active</p>
                      </div>
                      <Button 
                        variant="outline" 
                        className="border-red-300 text-red-600 hover:bg-red-50"
                        onClick={() => setShowArchiveDialog(true)}
                      >
                        <Archive className="w-4 h-4 mr-2" />
                        Archiver
                      </Button>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
                      <div>
                        <p className="font-medium text-slate-900">Supprimer le projet</p>
                        <p className="text-sm text-slate-600">Cette action est définitive et irréversible</p>
                      </div>
                      <Button 
                        variant="outline" 
                        className="border-red-600 text-red-600 hover:bg-red-100"
                        onClick={() => setShowDeleteDialog(true)}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Supprimer
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Dialog de confirmation de suppression */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer le projet "{project?.name}" ? Cette action est irréversible et supprimera également tous les livrables associés.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Annuler
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDeleteProject}
              className="bg-red-600 hover:bg-red-700"
            >
              Supprimer définitivement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de confirmation d'archivage */}
      <Dialog open={showArchiveDialog} onOpenChange={setShowArchiveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmer l'archivage</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir archiver le projet "{project?.name}" ? Le projet ne sera plus visible dans la liste active mais pourra être restauré ultérieurement.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowArchiveDialog(false)}>
              Annuler
            </Button>
            <Button 
              onClick={handleArchiveProject}
              className="bg-orange-600 hover:bg-orange-700"
            >
              Archiver le projet
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog d'upload de fichier */}
      <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload de fichier</DialogTitle>
            <DialogDescription>
              Uploadez le fichier pour le livrable "{selectedDeliverable?.name}"
            </DialogDescription>
          </DialogHeader>
          <div className="py-6">
            <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center">
              <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <p className="text-sm text-slate-600 mb-2">Glissez-déposez votre fichier ici</p>
              <p className="text-xs text-slate-500 mb-4">ou</p>
              <Button variant="outline" size="sm">
                Parcourir les fichiers
              </Button>
              <p className="text-xs text-slate-500 mt-4">
                Format accepté : {selectedDeliverable?.format}
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUploadDialog(false)}>
              Annuler
            </Button>
            <Button 
              onClick={handleConfirmUpload}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Confirmer l'upload
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}