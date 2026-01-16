import { useState, useEffect } from 'react';
import { UserPlus, Shield, Eye, Edit, Trash2, Check, X, Clock, Mail, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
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
import { Separator } from '@/app/components/ui/separator';
import {
  createProjectInvitation,
  getUserInvitations,
  cancelInvitation,
  getProjectAccessLevel,
  type ProjectInvitation
} from '@/lib/invitation-service';
import { notifyProjectInvitation } from '@/lib/notification-service';
import { User, Project } from '@/lib/local-db';

interface ProjectCollaboratorsProps {
  project: Project;
  currentUser: User;
  allUsers: User[];
  onProjectUpdate?: () => void;
}

export function ProjectCollaborators({
  project,
  currentUser,
  allUsers,
  onProjectUpdate
}: ProjectCollaboratorsProps) {
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [selectedAdminId, setSelectedAdminId] = useState('');
  const [selectedAccessLevel, setSelectedAccessLevel] = useState<'read-only' | 'full-access'>('read-only');
  const [sentInvitations, setSentInvitations] = useState<ProjectInvitation[]>([]);
  const [collaboratorAccess, setCollaboratorAccess] = useState<Record<string, 'none' | 'read-only' | 'full-access'>>({});
  const [isLoading, setIsLoading] = useState(false);

  // Filtrer les admins disponibles (pas déjà participants)
  const availableAdmins = allUsers.filter(user => 
    user.role === 'admin' && 
    !project.participants.includes(user.id) &&
    user.id !== currentUser.id
  );

  // Récupérer les participants admins
  const participantAdmins = allUsers.filter(user => 
    user.role === 'admin' && 
    project.participants.includes(user.id)
  );

  // Vérifier si l'utilisateur actuel peut inviter (doit être participant ou super-admin)
  const canInvite = currentUser.role === 'super-admin' || project.participants.includes(currentUser.id);

  useEffect(() => {
    loadInvitationsAndAccess();
  }, [project.id]);

  const loadInvitationsAndAccess = async () => {
    try {
      setIsLoading(true);
      
      // Charger les invitations envoyées pour ce projet
      const { sent } = await getUserInvitations(currentUser.id);
      const projectInvitations = sent.filter(inv => inv.projectId === project.id);
      setSentInvitations(projectInvitations);

      // Charger les niveaux d'accès pour tous les admins
      const accessLevels: Record<string, 'none' | 'read-only' | 'full-access'> = {};
      for (const user of allUsers) {
        if (user.role === 'admin' && !project.participants.includes(user.id)) {
          const access = await getProjectAccessLevel(user.id, project.id);
          if (access !== 'none') {
            accessLevels[user.id] = access;
          }
        }
      }
      setCollaboratorAccess(accessLevels);
    } catch (error) {
      console.error('Erreur chargement collaborateurs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendInvitation = async () => {
    if (!selectedAdminId) {
      toast.error('Veuillez sélectionner un admin');
      return;
    }

    const selectedAdmin = availableAdmins.find(a => a.id === selectedAdminId);
    if (!selectedAdmin) {
      toast.error('Admin introuvable');
      return;
    }

    try {
      const invitation = await createProjectInvitation({
        projectId: project.id,
        projectName: project.name,
        invitedByUserId: currentUser.id,
        invitedByUserName: currentUser.name,
        invitedByUserEmail: currentUser.email,
        invitedUserId: selectedAdmin.id,
        invitedUserName: selectedAdmin.name,
        invitedUserEmail: selectedAdmin.email,
        invitedUserRole: 'admin',
        accessLevel: selectedAccessLevel
      });

      // Envoyer la notification
      await notifyProjectInvitation(
        selectedAdmin.id,
        currentUser.name,
        project.name,
        invitation.id,
        selectedAccessLevel
      );

      toast.success(`✅ Invitation envoyée à ${selectedAdmin.name}`);
      setShowInviteDialog(false);
      setSelectedAdminId('');
      setSelectedAccessLevel('read-only');
      loadInvitationsAndAccess();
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
        loadInvitationsAndAccess();
      } else {
        toast.error('Impossible d\'annuler l\'invitation');
      }
    } catch (error) {
      console.error('Erreur annulation invitation:', error);
      toast.error('Erreur lors de l\'annulation');
    }
  };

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

  const collaboratorsWithAccess = Object.entries(collaboratorAccess).map(([userId, access]) => {
    const user = allUsers.find(u => u.id === userId);
    return user ? { user, access } : null;
  }).filter(Boolean) as Array<{ user: User; access: 'read-only' | 'full-access' }>;

  const pendingInvitations = sentInvitations.filter(inv => inv.status === 'pending');

  return (
    <div className="space-y-6">
      {/* Header avec bouton d'invitation */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Gestion des collaborateurs</h3>
          <p className="text-sm text-slate-500 mt-1">
            Gérez les admins qui ont accès à ce projet
          </p>
        </div>
        {canInvite && availableAdmins.length > 0 && (
          <Button onClick={() => setShowInviteDialog(true)}>
            <UserPlus className="w-4 h-4 mr-2" />
            Inviter un admin
          </Button>
        )}
      </div>

      {!canInvite && (
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="p-4 flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-amber-900">Permissions limitées</p>
              <p className="text-sm text-amber-700 mt-1">
                Vous avez un accès en lecture seule. Seuls les admins participants peuvent inviter d'autres collaborateurs.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Admins participants (accès complet permanent) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-base">
            <Shield className="w-5 h-5 mr-2 text-blue-600" />
            Admins participants ({participantAdmins.length})
          </CardTitle>
          <CardDescription>
            Admins avec accès complet permanent au projet
          </CardDescription>
        </CardHeader>
        <CardContent>
          {participantAdmins.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-4">
              Aucun admin participant
            </p>
          ) : (
            <div className="space-y-3">
              {participantAdmins.map(admin => (
                <div
                  key={admin.id}
                  className="flex items-center justify-between p-4 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarFallback className="bg-blue-100 text-blue-700">
                        {getInitials(admin.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-slate-900">{admin.name}</p>
                      <p className="text-sm text-slate-500">{admin.email}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                    <Shield className="w-3 h-3 mr-1" />
                    Participant
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Collaborateurs invités */}
      {collaboratorsWithAccess.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-base">
              <UserPlus className="w-5 h-5 mr-2 text-green-600" />
              Collaborateurs invités ({collaboratorsWithAccess.length})
            </CardTitle>
            <CardDescription>
              Admins ayant accepté une invitation au projet
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {collaboratorsWithAccess.map(({ user, access }) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between p-4 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarFallback className="bg-green-100 text-green-700">
                        {getInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-slate-900">{user.name}</p>
                      <p className="text-sm text-slate-500">{user.email}</p>
                    </div>
                  </div>
                  {getAccessBadge(access)}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Invitations en attente */}
      {canInvite && pendingInvitations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-base">
              <Mail className="w-5 h-5 mr-2 text-orange-600" />
              Invitations en attente ({pendingInvitations.length})
            </CardTitle>
            <CardDescription>
              Invitations envoyées en attente de réponse
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingInvitations.map(invitation => (
                <div
                  key={invitation.id}
                  className="flex items-center justify-between p-4 rounded-lg border border-orange-200 bg-orange-50"
                >
                  <div className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarFallback className="bg-orange-100 text-orange-700">
                        {getInitials(invitation.invitedUser.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-slate-900">{invitation.invitedUser.name}</p>
                      <p className="text-sm text-slate-500">{invitation.invitedUser.email}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        {getStatusBadge(invitation.status)}
                        {getAccessBadge(invitation.accessLevel)}
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCancelInvitation(invitation.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Message si aucun admin disponible */}
      {canInvite && availableAdmins.length === 0 && (
        <Card className="bg-slate-50 border-slate-200">
          <CardContent className="p-6 text-center">
            <AlertCircle className="w-8 h-8 text-slate-400 mx-auto mb-3" />
            <p className="text-sm text-slate-600">
              Aucun admin disponible pour être invité
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Tous les admins sont déjà participants ou invités sur ce projet
            </p>
          </CardContent>
        </Card>
      )}

      {/* Dialog d'invitation */}
      <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Inviter un admin sur le projet</DialogTitle>
            <DialogDescription>
              Invitez un autre admin à collaborer sur "{project.name}"
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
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
                onValueChange={(value) => setSelectedAccessLevel(value as 'read-only' | 'full-access')}
              >
                <SelectTrigger id="access">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="read-only">
                    <div className="flex items-center space-x-2">
                      <Eye className="w-4 h-4" />
                      <div className="flex flex-col items-start">
                        <span className="font-medium">Lecture seule</span>
                        <span className="text-xs text-slate-500">
                          Peut consulter le projet et télécharger les fichiers
                        </span>
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="full-access">
                    <div className="flex items-center space-x-2">
                      <Edit className="w-4 h-4" />
                      <div className="flex flex-col items-start">
                        <span className="font-medium">Accès complet (Admin collaborateur)</span>
                        <span className="text-xs text-slate-500">
                          Mêmes droits que l'admin principal du projet
                        </span>
                      </div>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-4">
                <div className="flex items-start space-x-2">
                  <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="text-xs text-blue-700 space-y-2">
                    <p className="font-medium">À propos des permissions :</p>
                    <div className="space-y-2">
                      <div>
                        <p className="font-semibold">📖 Lecture seule :</p>
                        <ul className="list-disc pl-4 space-y-1 mt-1">
                          <li>Consulter les informations du projet</li>
                          <li>Voir la liste de tous les livrables</li>
                          <li>Télécharger les fichiers uploadés</li>
                          <li>Accéder à l'historique et aux analyses</li>
                        </ul>
                      </div>
                      <div>
                        <p className="font-semibold">✏️ Accès complet (Admin collaborateur) :</p>
                        <ul className="list-disc pl-4 space-y-1 mt-1">
                          <li>Toutes les permissions de lecture seule</li>
                          <li>Créer et modifier des livrables</li>
                          <li>Définir les dates limites et formats</li>
                          <li>Assigner des livrables aux clients</li>
                          <li>Inviter d'autres admins au projet</li>
                          <li>Modifier les informations du projet</li>
                        </ul>
                        <p className="text-xs text-blue-600 mt-2 italic">
                          ⚠️ Avec l'accès complet, l'admin invité devient participant au projet avec les mêmes droits que vous.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowInviteDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleSendInvitation} disabled={!selectedAdminId}>
              <Mail className="w-4 h-4 mr-2" />
              Envoyer l'invitation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}