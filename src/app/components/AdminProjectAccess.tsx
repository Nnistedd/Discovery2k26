import { useState, useEffect } from 'react';
import { Search, UserPlus, Shield, Eye, Edit, Trash2, Check, X, Clock, Mail, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { Input } from '@/app/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/app/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select';
import { Label } from '@/app/components/ui/label';
import { Avatar, AvatarFallback } from '@/app/components/ui/avatar';
import {
  createProjectInvitation,
  getUserInvitations,
  cancelInvitation,
  getProjectAccessLevel,
  type ProjectInvitation
} from '@/lib/invitation-service';
import { notifyProjectInvitation } from '@/lib/notification-service';
import { canInviteAdminToProject } from '@/lib/permissions';
import { User, Project, getProjects } from '@/lib/local-db';

interface AdminProjectAccessProps {
  currentUser: User;
  allUsers: User[];
}

export function AdminProjectAccess({
  currentUser,
  allUsers
}: AdminProjectAccessProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [selectedAdminId, setSelectedAdminId] = useState('');
  const [selectedAccessLevel, setSelectedAccessLevel] = useState<'read-only' | 'full-access'>('read-only');
  const [sentInvitations, setSentInvitations] = useState<ProjectInvitation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [currentUser.id]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const projectsData = await getProjects();
      
      // Filtrer les projets: Super admin voit tous, les admins voient ceux auxquels ils peuvent inviter
      let filteredProjects: Project[] = projectsData;
      if (currentUser.role === 'admin') {
        const results = await Promise.all(
          projectsData.map(async (project: Project) => {
            const canInvite = await canInviteAdminToProject(currentUser, project);
            return canInvite ? project : null;
          })
        );
        filteredProjects = results.filter((p: any): p is Project => p !== null);
      }
      
      setProjects(filteredProjects);
      
      const { sent } = await getUserInvitations(currentUser.id);
      setSentInvitations(sent);
    } catch (error) {
      console.error('Erreur chargement données:', error);
      toast.error('Erreur lors du chargement des données');
    } finally {
      setIsLoading(false);
    }
  };

  const selectedProject = projects.find(p => p.id === selectedProjectId);
  const allAdmins = allUsers.filter(u => u.role === 'admin');
  
  // Admins disponibles pour invitation (pas déjà participants du projet)
  const availableAdmins = selectedProject
    ? allAdmins.filter(admin => 
        !selectedProject.participants.includes(admin.id) &&
        admin.id !== currentUser.id &&
        !sentInvitations.find(inv => 
          inv.projectId === selectedProject.id && 
          inv.invitedUser.id === admin.id && 
          inv.status === 'pending'
        )
      )
    : [];

  const handleSendInvitation = async () => {
    if (!selectedProjectId || !selectedAdminId) {
      toast.error('Veuillez sélectionner un projet et un admin');
      return;
    }

    if (!selectedProject) {
      toast.error('Projet introuvable');
      return;
    }

    const selectedAdmin = allAdmins.find(a => a.id === selectedAdminId);
    if (!selectedAdmin) {
      toast.error('Admin introuvable');
      return;
    }

    try {
      const invitation = await createProjectInvitation({
        projectId: selectedProject.id,
        projectName: selectedProject.name,
        invitedByUserId: currentUser.id,
        invitedByUserName: currentUser.name,
        invitedByUserEmail: currentUser.email,
        invitedUserId: selectedAdmin.id,
        invitedUserName: selectedAdmin.name,
        invitedUserEmail: selectedAdmin.email,
        invitedUserRole: 'admin',
        accessLevel: selectedAccessLevel
      });

      await notifyProjectInvitation(
        selectedAdmin.id,
        currentUser.name,
        selectedProject.name,
        invitation.id
      );

      toast.success(`✅ Invitation envoyée à ${selectedAdmin.name}`);
      setShowInviteDialog(false);
      setSelectedProjectId('');
      setSelectedAdminId('');
      setSelectedAccessLevel('read-only');
      loadData();
    } catch (error) {
      console.error('Erreur envoi invitation:', error);
      toast.error('Erreur lors de l\'envoi de l\'invitation');
    }
  };

  const handleCancelInvitation = async (invitationId: string) => {
    try {
      const success = await cancelInvitation(invitationId, currentUser.id);
      if (success) {
        toast.success('Invitation annulée');
        loadData();
      } else {
        toast.error('Impossible d\'annuler l\'invitation');
      }
    } catch (error) {
      console.error('Erreur annulation invitation:', error);
      toast.error('Erreur lors de l\'annulation');
    }
  };

  const filteredProjects = projects.filter(project =>
    project.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getAccessBadge = (accessLevel: 'read-only' | 'full-access') => {
    if (accessLevel === 'full-access') {
      return (
        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
          <Edit className="w-3 h-3 mr-1" />
          Accès complet
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="bg-slate-50 text-slate-700 border-slate-200">
        <Eye className="w-3 h-3 mr-1" />
        Lecture seule
      </Badge>
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
            <Clock className="w-3 h-3 mr-1" />
            En attente
          </Badge>
        );
      case 'accepted':
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            <Check className="w-3 h-3 mr-1" />
            Acceptée
          </Badge>
        );
      case 'declined':
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
            <X className="w-3 h-3 mr-1" />
            Refusée
          </Badge>
        );
      case 'expired':
        return (
          <Badge variant="outline" className="bg-slate-50 text-slate-700 border-slate-200">
            <AlertCircle className="w-3 h-3 mr-1" />
            Expirée
          </Badge>
        );
      default:
        return null;
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const pendingInvitations = sentInvitations.filter(inv => inv.status === 'pending');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Chargement en cours...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Gestion de l'accès des admins aux projets</h2>
        <p className="text-slate-600 mt-2">
          Invitez d'autres admins à collaborer sur vos projets
        </p>
      </div>

      {/* Bouton d'invitation */}
      <div className="flex justify-end">
        <Button onClick={() => setShowInviteDialog(true)}>
          <UserPlus className="w-4 h-4 mr-2" />
          Ajouter un admin à un projet
        </Button>
      </div>

      {/* Liste des invitations en attente */}
      {pendingInvitations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-base">
              <Mail className="w-5 h-5 mr-2 text-orange-600" />
              Invitations envoyées ({pendingInvitations.length})
            </CardTitle>
            <CardDescription>
              Invitations en attente de réponse
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingInvitations.map(invitation => (
                <div
                  key={invitation.id}
                  className="flex items-center justify-between p-4 rounded-lg border border-orange-200 bg-orange-50"
                >
                  <div className="flex items-center space-x-3 flex-1">
                    <Avatar>
                      <AvatarFallback className="bg-orange-100 text-orange-700">
                        {getInitials(invitation.invitedUser.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-medium text-slate-900">{invitation.invitedUser.name}</p>
                      <p className="text-sm text-slate-500">{invitation.invitedUser.email}</p>
                      <div className="flex items-center space-x-2 mt-2">
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                          {invitation.projectName}
                        </Badge>
                        {getStatusBadge(invitation.status)}
                        {getAccessBadge(invitation.accessLevel)}
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCancelInvitation(invitation.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 ml-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Liste des projets */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
          <Input
            placeholder="Rechercher un projet..."
            value={searchTerm}
            onChange={(e: any) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {filteredProjects.length === 0 ? (
          <Card className="bg-slate-50 border-slate-200">
            <CardContent className="p-6 text-center">
              <AlertCircle className="w-8 h-8 text-slate-400 mx-auto mb-3" />
              <p className="text-sm text-slate-600">
                {searchTerm ? 'Aucun projet ne correspond à votre recherche' : 'Aucun projet disponible'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredProjects.map(project => {
              const projectInvitations = sentInvitations.filter(inv => inv.projectId === project.id);
              const participantAdmins = allAdmins.filter(u => project.participants.includes(u.id));
              
              return (
                <Card key={project.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="flex items-center text-base">
                          <Shield className="w-5 h-5 mr-2 text-blue-600" />
                          {project.name}
                        </CardTitle>
                        <CardDescription className="mt-1">
                          {project.status === 'active' ? '🟢 Actif' : '⚫ Inactif'}
                        </CardDescription>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => {
                          setSelectedProjectId(project.id);
                          setShowInviteDialog(true);
                        }}
                      >
                        <UserPlus className="w-4 h-4 mr-1" />
                        Ajouter admin
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Admins participants */}
                    <div>
                      <h4 className="text-sm font-semibold text-slate-700 mb-2">
                        Admins participants ({participantAdmins.length})
                      </h4>
                      {participantAdmins.length === 0 ? (
                        <p className="text-xs text-slate-500">Aucun admin participant</p>
                      ) : (
                        <div className="space-y-2">
                          {participantAdmins.map(admin => (
                            <div key={admin.id} className="flex items-center space-x-2 text-sm">
                              <Avatar className="h-6 w-6">
                                <AvatarFallback className="text-xs bg-blue-100 text-blue-700">
                                  {getInitials(admin.name)}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-slate-700">{admin.name}</span>
                              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs">
                                Participant
                              </Badge>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Invitations pour ce projet */}
                    {projectInvitations.length > 0 && (
                      <div>
                        <h4 className="text-sm font-semibold text-slate-700 mb-2">
                          Invitations ({projectInvitations.length})
                        </h4>
                        <div className="space-y-2">
                          {projectInvitations.map(invitation => (
                            <div key={invitation.id} className="flex items-center justify-between text-sm p-2 bg-slate-50 rounded">
                              <div className="flex items-center space-x-2">
                                <Avatar className="h-6 w-6">
                                  <AvatarFallback className="text-xs bg-slate-200 text-slate-700">
                                    {getInitials(invitation.invitedUser.name)}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="text-slate-700">{invitation.invitedUser.name}</p>
                                  <p className="text-xs text-slate-500">{invitation.invitedUser.email}</p>
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                {getStatusBadge(invitation.status)}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Dialog d'invitation */}
      <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ajouter un admin à un projet</DialogTitle>
            <DialogDescription>
              Invitez un admin à collaborer sur un projet
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="project">Sélectionner un projet</Label>
              <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
                <SelectTrigger id="project">
                  <SelectValue placeholder="Choisir un projet..." />
                </SelectTrigger>
                <SelectContent>
                  {projects.map(project => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedProject && availableAdmins.length > 0 && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="admin">Sélectionner un admin</Label>
                  <Select value={selectedAdminId} onValueChange={setSelectedAdminId}>
                    <SelectTrigger id="admin">
                      <SelectValue placeholder="Choisir un admin..." />
                    </SelectTrigger>
                    <SelectContent>
                      {availableAdmins.map(admin => (
                        <SelectItem key={admin.id} value={admin.id}>
                          <div className="flex flex-col items-start">
                            <span className="font-medium">{admin.name}</span>
                            <span className="text-xs text-slate-500">{admin.email}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="access">Niveau d'accès</Label>
                  <Select 
                    value={selectedAccessLevel} 
                    onValueChange={(value: any) => setSelectedAccessLevel(value as 'read-only' | 'full-access')}
                  >
                    <SelectTrigger id="access">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="read-only">
                        <div className="flex items-center space-x-2">
                          <Eye className="w-4 h-4" />
                          <span>Lecture seule</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="full-access">
                        <div className="flex items-center space-x-2">
                          <Edit className="w-4 h-4" />
                          <span>Accès complet</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            {selectedProject && availableAdmins.length === 0 && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="text-sm text-amber-700">
                  Aucun admin disponible pour être invité sur ce projet
                </p>
              </div>
            )}

            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-4">
                <div className="flex items-start space-x-2">
                  <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="text-xs text-blue-700 space-y-1">
                    <p className="font-medium">Permissions :</p>
                    <ul className="list-disc pl-4 space-y-1">
                      <li><strong>Lecture seule</strong> : Consultation et téléchargement</li>
                      <li><strong>Accès complet</strong> : Toutes les actions sauf suppression</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowInviteDialog(false)}>
              Annuler
            </Button>
            <Button 
              onClick={handleSendInvitation} 
              disabled={!selectedProjectId || !selectedAdminId || (selectedProject && availableAdmins.length === 0)}
            >
              <Mail className="w-4 h-4 mr-2" />
              Envoyer l'invitation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
