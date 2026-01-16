import { useState, useEffect } from 'react';
import { Mail, Send, Check, X, Clock, UserPlus, Trash2, Eye, AlertCircle, Shield, Edit } from 'lucide-react';
import { toast } from 'sonner';
import {
  createProjectInvitation,
  getUserInvitations,
  acceptInvitation,
  declineInvitation,
  cancelInvitation,
  getInvitationStats,
  type ProjectInvitation
} from '@/lib/invitation-service';
import { notifyProjectInvitation } from '@/lib/notification-service';

interface ProjectInvitationsProps {
  currentUser: {
    id: string;
    name: string;
    email: string;
    role: 'super-admin' | 'admin' | 'client';
  };
  projects: Array<{
    id: string;
    name: string;
  }>;
  availableAdmins: Array<{
    id: string;
    name: string;
    email: string;
    role: 'admin';
  }>;
}

export function ProjectInvitations({
  currentUser,
  projects,
  availableAdmins
}: ProjectInvitationsProps) {
  const [receivedInvitations, setReceivedInvitations] = useState<ProjectInvitation[]>([]);
  const [sentInvitations, setSentInvitations] = useState<ProjectInvitation[]>([]);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'received' | 'sent'>('received');
  const [isLoading, setIsLoading] = useState(true);

  // Formulaire d'invitation
  const [inviteForm, setInviteForm] = useState({
    projectId: '',
    adminId: '',
    accessLevel: 'read-only' as 'read-only' | 'full-access' // Ajout du choix du niveau d'accès
  });

  useEffect(() => {
    loadInvitations();
  }, [currentUser.id]);

  const loadInvitations = async () => {
    try {
      setIsLoading(true);
      const { received, sent } = await getUserInvitations(currentUser.id);
      setReceivedInvitations(received);
      setSentInvitations(sent);
    } catch (error) {
      console.error('Erreur chargement invitations:', error);
      toast.error('Erreur lors du chargement des invitations');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendInvitation = async () => {
    if (!inviteForm.projectId || !inviteForm.adminId) {
      toast.error('Veuillez sélectionner un projet et un admin');
      return;
    }

    const project = projects.find(p => p.id === inviteForm.projectId);
    const admin = availableAdmins.find(a => a.id === inviteForm.adminId);

    if (!project || !admin) {
      toast.error('Projet ou admin introuvable');
      return;
    }

    try {
      const invitation = await createProjectInvitation({
        projectId: project.id,
        projectName: project.name,
        invitedByUserId: currentUser.id,
        invitedByUserName: currentUser.name,
        invitedByUserEmail: currentUser.email,
        invitedUserId: admin.id,
        invitedUserName: admin.name,
        invitedUserEmail: admin.email,
        invitedUserRole: admin.role,
        accessLevel: inviteForm.accessLevel
      });

      // Envoyer la notification
      await notifyProjectInvitation(
        admin.id,
        currentUser.name,
        project.name,
        invitation.id,
        inviteForm.accessLevel
      );

      toast.success(`✅ Invitation envoyée à ${admin.name}`);
      setShowInviteForm(false);
      setInviteForm({ projectId: '', adminId: '', accessLevel: 'read-only' });
      loadInvitations();
    } catch (error) {
      console.error('Erreur envoi invitation:', error);
      toast.error('Erreur lors de l\'envoi de l\'invitation');
    }
  };

  const handleAccept = async (invitationId: string) => {
    try {
      const result = await acceptInvitation(invitationId);
      if (result) {
        toast.success('✅ Invitation acceptée - Vous avez maintenant accès au projet');
        loadInvitations();
      } else {
        toast.error('Impossible d\'accepter l\'invitation');
      }
    } catch (error) {
      console.error('Erreur acceptation:', error);
      toast.error('Erreur lors de l\'acceptation');
    }
  };

  const handleDecline = async (invitationId: string) => {
    try {
      const result = await declineInvitation(invitationId);
      if (result) {
        toast.success('Invitation refusée');
        loadInvitations();
      } else {
        toast.error('Impossible de refuser l\'invitation');
      }
    } catch (error) {
      console.error('Erreur refus:', error);
      toast.error('Erreur lors du refus');
    }
  };

  const handleCancel = async (invitationId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir annuler cette invitation ?')) {
      return;
    }

    try {
      const result = await cancelInvitation(invitationId, currentUser.id);
      if (result) {
        toast.success('Invitation annulée');
        loadInvitations();
      } else {
        toast.error('Impossible d\'annuler l\'invitation');
      }
    } catch (error) {
      console.error('Erreur annulation:', error);
      toast.error('Erreur lors de l\'annulation');
    }
  };

  const getStatusBadge = (invitation: ProjectInvitation) => {
    const badges = {
      pending: (
        <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 text-xs font-medium rounded-full">
          <Clock className="w-3 h-3" />
          En attente
        </span>
      ),
      accepted: (
        <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 text-xs font-medium rounded-full">
          <Check className="w-3 h-3" />
          Acceptée
        </span>
      ),
      declined: (
        <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 text-xs font-medium rounded-full">
          <X className="w-3 h-3" />
          Refusée
        </span>
      ),
      expired: (
        <span className="inline-flex items-center gap-1 px-3 py-1 bg-slate-100 dark:bg-slate-900/30 text-slate-800 dark:text-slate-200 text-xs font-medium rounded-full">
          <AlertCircle className="w-3 h-3" />
          Expirée
        </span>
      )
    };

    return badges[invitation.status];
  };

  const receivedStats = getInvitationStats(receivedInvitations);
  const sentStats = getInvitationStats(sentInvitations);

  if (currentUser.role === 'client') {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-8 text-center">
        <Eye className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
          Fonctionnalité réservée aux administrateurs
        </h3>
        <p className="text-slate-600 dark:text-slate-400">
          Seuls les administrateurs peuvent inviter d'autres administrateurs
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Chargement des invitations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">
            Invitations Projet
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Invitez des administrateurs avec accès lecture seule ou complet
          </p>
        </div>
        
        <button
          onClick={() => setShowInviteForm(!showInviteForm)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <UserPlus className="w-5 h-5" />
          Inviter un admin
        </button>
      </div>

      {/* Formulaire d'invitation */}
      {showInviteForm && (
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
            Inviter un administrateur
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Projet
              </label>
              <select
                value={inviteForm.projectId}
                onChange={(e) => setInviteForm({ ...inviteForm, projectId: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                <option value="">Sélectionner un projet</option>
                {projects.map(project => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Administrateur
              </label>
              <select
                value={inviteForm.adminId}
                onChange={(e) => setInviteForm({ ...inviteForm, adminId: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                <option value="">Sélectionner un admin</option>
                {availableAdmins.map(admin => (
                  <option key={admin.id} value={admin.id}>
                    {admin.name} ({admin.email})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
              Niveau d'accès
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Option Lecture seule */}
              <button
                type="button"
                onClick={() => setInviteForm({ ...inviteForm, accessLevel: 'read-only' })}
                className={`p-4 rounded-lg border-2 transition-all text-left ${
                  inviteForm.accessLevel === 'read-only'
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-slate-200 dark:border-slate-600 hover:border-blue-400 dark:hover:border-blue-500'
                }`}
              >
                <div className="flex items-start gap-3">
                  <Eye className={`w-5 h-5 mt-0.5 ${
                    inviteForm.accessLevel === 'read-only' 
                      ? 'text-blue-600 dark:text-blue-400' 
                      : 'text-slate-400 dark:text-slate-500'
                  }`} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-slate-900 dark:text-white">Lecture seule</span>
                      {inviteForm.accessLevel === 'read-only' && (
                        <Check className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      )}
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Consulter et télécharger uniquement
                    </p>
                  </div>
                </div>
              </button>

              {/* Option Accès complet */}
              <button
                type="button"
                onClick={() => setInviteForm({ ...inviteForm, accessLevel: 'full-access' })}
                className={`p-4 rounded-lg border-2 transition-all text-left ${
                  inviteForm.accessLevel === 'full-access'
                    ? 'border-green-600 bg-green-50 dark:bg-green-900/20'
                    : 'border-slate-200 dark:border-slate-600 hover:border-green-400 dark:hover:border-green-500'
                }`}
              >
                <div className="flex items-start gap-3">
                  <Shield className={`w-5 h-5 mt-0.5 ${
                    inviteForm.accessLevel === 'full-access' 
                      ? 'text-green-600 dark:text-green-400' 
                      : 'text-slate-400 dark:text-slate-500'
                  }`} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-slate-900 dark:text-white">Accès complet</span>
                      {inviteForm.accessLevel === 'full-access' && (
                        <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
                      )}
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Tous les droits sur le projet
                    </p>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Message d'information selon le niveau d'accès */}
          {inviteForm.accessLevel === 'read-only' ? (
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <Eye className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                <div className="text-sm text-blue-800 dark:text-blue-200">
                  <p className="font-semibold mb-1">Accès en lecture seule</p>
                  <p>
                    L'administrateur invité pourra consulter le projet et télécharger les fichiers, 
                    mais ne pourra pas modifier ou supprimer les livrables.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5" />
                <div className="text-sm text-green-800 dark:text-green-200">
                  <p className="font-semibold mb-1">Accès complet</p>
                  <p>
                    L'administrateur invité aura tous les droits sur le projet : créer, modifier, supprimer 
                    des livrables, uploader et télécharger des fichiers. Parfait pour la coopération entre projets.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3">
            <button
              onClick={() => {
                setShowInviteForm(false);
                setInviteForm({ projectId: '', adminId: '', accessLevel: 'read-only' });
              }}
              className="px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={handleSendInvitation}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Send className="w-4 h-4" />
              Envoyer l'invitation
            </button>
          </div>
        </div>
      )}

      {/* Onglets */}
      <div className="border-b border-slate-200 dark:border-slate-700">
        <div className="flex gap-4">
          <button
            onClick={() => setActiveTab('received')}
            className={`px-4 py-3 font-medium border-b-2 transition-colors ${
              activeTab === 'received'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <Mail className="w-5 h-5" />
              <span>Invitations reçues</span>
              {receivedStats.pending > 0 && (
                <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 text-xs font-bold rounded-full">
                  {receivedStats.pending}
                </span>
              )}
            </div>
          </button>

          <button
            onClick={() => setActiveTab('sent')}
            className={`px-4 py-3 font-medium border-b-2 transition-colors ${
              activeTab === 'sent'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <Send className="w-5 h-5" />
              <span>Invitations envoyées</span>
              {sentStats.pending > 0 && (
                <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-900/30 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-full">
                  {sentStats.pending}
                </span>
              )}
            </div>
          </button>
        </div>
      </div>

      {/* Contenu */}
      {activeTab === 'received' && (
        <div className="space-y-3">
          {receivedInvitations.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-12 text-center">
              <Mail className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                Aucune invitation reçue
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                Vous n'avez pas encore reçu d'invitation
              </p>
            </div>
          ) : (
            receivedInvitations.map(invitation => (
              <div
                key={invitation.id}
                className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                        {invitation.projectName}
                      </h3>
                      {getStatusBadge(invitation)}
                    </div>
                    
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                      Invité par <strong>{invitation.invitedBy.name}</strong> ({invitation.invitedBy.email})
                    </p>

                    <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-500">
                      <span>
                        📅 Reçu le {new Date(invitation.createdAt).toLocaleDateString('fr-FR')}
                      </span>
                      {invitation.status === 'pending' && (
                        <span>
                          ⏳ Expire le {new Date(invitation.expiresAt).toLocaleDateString('fr-FR')}
                        </span>
                      )}
                    </div>
                  </div>

                  {invitation.status === 'pending' && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleAccept(invitation.id)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
                      >
                        <Check className="w-4 h-4" />
                        Accepter
                      </button>
                      <button
                        onClick={() => handleDecline(invitation.id)}
                        className="px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors flex items-center gap-2"
                      >
                        <X className="w-4 h-4" />
                        Refuser
                      </button>
                    </div>
                  )}
                </div>

                {invitation.accessLevel === 'read-only' && (
                  <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400">
                    <Eye className="w-4 h-4" />
                    <span>Accès en lecture seule</span>
                  </div>
                )}
                {invitation.accessLevel === 'full-access' && (
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3 mt-3">
                    <div className="flex items-start gap-2">
                      <Shield className="w-4 h-4 text-green-600 dark:text-green-400 mt-0.5" />
                      <div className="text-sm text-green-800 dark:text-green-200">
                        <p className="font-semibold mb-1">Accès complet - Admin collaborateur</p>
                        <p className="text-xs">
                          En acceptant, vous deviendrez participant au projet avec les mêmes droits que l'admin principal :
                          création/modification de livrables, gestion des collaborateurs, modification du projet.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'sent' && (
        <div className="space-y-3">
          {sentInvitations.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-12 text-center">
              <Send className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                Aucune invitation envoyée
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                Vous n'avez pas encore envoyé d'invitation
              </p>
            </div>
          ) : (
            sentInvitations.map(invitation => (
              <div
                key={invitation.id}
                className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                        {invitation.projectName}
                      </h3>
                      {getStatusBadge(invitation)}
                    </div>
                    
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                      Invité: <strong>{invitation.invitedUser.name}</strong> ({invitation.invitedUser.email})
                    </p>

                    <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-500 mb-3">
                      <span>
                        📅 Envoyé le {new Date(invitation.createdAt).toLocaleDateString('fr-FR')}
                      </span>
                      {invitation.respondedAt && (
                        <span>
                          {invitation.status === 'accepted' ? '✅' : '❌'} Répondu le {new Date(invitation.respondedAt).toLocaleDateString('fr-FR')}
                        </span>
                      )}
                    </div>

                    {/* Badge niveau d'accès */}
                    {invitation.accessLevel === 'read-only' && (
                      <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400">
                        <Eye className="w-4 h-4" />
                        <span>Accès en lecture seule</span>
                      </div>
                    )}
                    {invitation.accessLevel === 'full-access' && (
                      <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                        <Shield className="w-4 h-4" />
                        <span>Accès complet</span>
                      </div>
                    )}
                  </div>

                  {invitation.status === 'pending' && (
                    <button
                      onClick={() => handleCancel(invitation.id)}
                      className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      title="Annuler l'invitation"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}