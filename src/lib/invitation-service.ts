// Service de gestion des invitations entre admins
// Permet à un admin d'inviter un autre admin en lecture seule sur un projet

export interface ProjectInvitation {
  id: string;
  projectId: string;
  projectName: string;
  invitedBy: {
    id: string;
    name: string;
    email: string;
  };
  invitedUser: {
    id: string;
    name: string;
    email: string;
    role: 'admin';
  };
  status: 'pending' | 'accepted' | 'declined' | 'expired';
  accessLevel: 'read-only' | 'full-access'; // Modifié pour supporter les deux types d'accès
  createdAt: string;
  expiresAt: string;
  respondedAt?: string;
}

// Clé de stockage
const STORAGE_KEY = 'luxdev_invitations';

/**
 * Génère un ID unique
 */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Récupère les invitations depuis le localStorage
 */
function getInvitations(): ProjectInvitation[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Erreur lecture invitations:', error);
    return [];
  }
}

/**
 * Sauvegarde les invitations dans le localStorage
 */
function saveInvitations(invitations: ProjectInvitation[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(invitations));
  } catch (error) {
    console.error('Erreur sauvegarde invitations:', error);
  }
}

/**
 * Crée une nouvelle invitation pour un projet
 */
export async function createProjectInvitation(params: {
  projectId: string;
  projectName: string;
  invitedByUserId: string;
  invitedByUserName: string;
  invitedByUserEmail: string;
  invitedUserId: string;
  invitedUserName: string;
  invitedUserEmail: string;
  invitedUserRole: 'admin';
  accessLevel?: 'read-only' | 'full-access'; // Optionnel avec valeur par défaut
}): Promise<ProjectInvitation> {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // Expire dans 7 jours

  const invitation: ProjectInvitation = {
    id: generateId(),
    projectId: params.projectId,
    projectName: params.projectName,
    invitedBy: {
      id: params.invitedByUserId,
      name: params.invitedByUserName,
      email: params.invitedByUserEmail,
    },
    invitedUser: {
      id: params.invitedUserId,
      name: params.invitedUserName,
      email: params.invitedUserEmail,
      role: params.invitedUserRole,
    },
    status: 'pending',
    accessLevel: params.accessLevel || 'read-only', // Par défaut lecture seule
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
  };

  const invitations = getInvitations();
  invitations.push(invitation);
  saveInvitations(invitations);

  console.log('✉️ Invitation créée:', invitation);

  return invitation;
}

/**
 * Récupère toutes les invitations pour un utilisateur
 */
export async function getUserInvitations(userId: string): Promise<{
  received: ProjectInvitation[];
  sent: ProjectInvitation[];
}> {
  await new Promise(resolve => setTimeout(resolve, 200)); // Simulation async
  
  const invitations = getInvitations();
  const now = new Date();

  // Marquer les invitations expirées
  const updated = invitations.map(inv => {
    if (inv.status === 'pending' && new Date(inv.expiresAt) < now) {
      return { ...inv, status: 'expired' as const };
    }
    return inv;
  });
  saveInvitations(updated);

  const received = updated.filter(inv => inv.invitedUser.id === userId);
  const sent = updated.filter(inv => inv.invitedBy.id === userId);

  return { received, sent };
}

/**
 * Accepte une invitation
 * Si l'invitation a un accès complet, ajoute l'utilisateur aux participants du projet
 */
export async function acceptInvitation(invitationId: string): Promise<ProjectInvitation | null> {
  const invitations = getInvitations();
  const index = invitations.findIndex(inv => inv.id === invitationId);

  if (index === -1) {
    console.error('Invitation non trouvée:', invitationId);
    return null;
  }

  const invitation = invitations[index];
  
  // Vérifier l'état
  if (invitation.status !== 'pending') {
    console.error('Invitation déjà traitée:', invitation.status);
    return null;
  }

  // Vérifier l'expiration
  if (new Date(invitation.expiresAt) < new Date()) {
    invitations[index].status = 'expired';
    saveInvitations(invitations);
    console.error('Invitation expirée');
    return null;
  }

  // Accepter l'invitation
  invitations[index].status = 'accepted';
  invitations[index].respondedAt = new Date().toISOString();
  saveInvitations(invitations);

  // Si l'accès est complet, ajouter l'utilisateur aux participants du projet
  if (invitation.accessLevel === 'full-access') {
    try {
      await addUserToProjectParticipants(invitation.projectId, invitation.invitedUser.id);
      console.log(`✅ Utilisateur ${invitation.invitedUser.id} ajouté aux participants du projet ${invitation.projectId}`);
    } catch (error) {
      console.error('Erreur lors de l\'ajout aux participants:', error);
      // L'invitation reste acceptée même si l'ajout échoue
    }
  }

  console.log('✅ Invitation acceptée:', invitations[index]);
  
  return invitations[index];
}

/**
 * Ajoute un utilisateur aux participants d'un projet
 */
async function addUserToProjectParticipants(projectId: string, userId: string): Promise<void> {
  // Récupérer les projets depuis localStorage
  const projectsData = localStorage.getItem('luxdev_projects');
  if (!projectsData) {
    throw new Error('Aucun projet trouvé');
  }

  const projects = JSON.parse(projectsData);
  const projectIndex = projects.findIndex((p: any) => p.id === projectId);

  if (projectIndex === -1) {
    throw new Error('Projet non trouvé');
  }

  // Vérifier si l'utilisateur n'est pas déjà participant
  if (!projects[projectIndex].participants.includes(userId)) {
    projects[projectIndex].participants.push(userId);
    projects[projectIndex].updatedAt = new Date().toISOString();
    
    // Sauvegarder
    localStorage.setItem('luxdev_projects', JSON.stringify(projects));
  }
}

/**
 * Refuse une invitation
 */
export async function declineInvitation(invitationId: string): Promise<ProjectInvitation | null> {
  const invitations = getInvitations();
  const index = invitations.findIndex(inv => inv.id === invitationId);

  if (index === -1) {
    console.error('Invitation non trouvée:', invitationId);
    return null;
  }

  const invitation = invitations[index];
  
  // Vérifier l'état
  if (invitation.status !== 'pending') {
    console.error('Invitation déjà traitée:', invitation.status);
    return null;
  }

  // Refuser l'invitation
  invitations[index].status = 'declined';
  invitations[index].respondedAt = new Date().toISOString();
  saveInvitations(invitations);

  console.log('❌ Invitation refusée:', invitations[index]);
  
  return invitations[index];
}

/**
 * Annule une invitation (par l'émetteur)
 */
export async function cancelInvitation(invitationId: string, userId: string): Promise<boolean> {
  const invitations = getInvitations();
  const index = invitations.findIndex(inv => inv.id === invitationId);

  if (index === -1) {
    console.error('Invitation non trouvée:', invitationId);
    return false;
  }

  const invitation = invitations[index];
  
  // Vérifier que c'est bien l'émetteur qui annule
  if (invitation.invitedBy.id !== userId) {
    console.error('Seul l\'émetteur peut annuler l\'invitation');
    return false;
  }

  // Supprimer l'invitation
  invitations.splice(index, 1);
  saveInvitations(invitations);

  console.log('🗑️ Invitation annulée:', invitation);
  
  return true;
}

/**
 * Vérifie si un utilisateur a accès en lecture seule à un projet via invitation
 */
export async function hasReadOnlyAccess(userId: string, projectId: string): Promise<boolean> {
  const invitations = getInvitations();
  
  return invitations.some(inv => 
    inv.invitedUser.id === userId &&
    inv.projectId === projectId &&
    inv.status === 'accepted' &&
    inv.accessLevel === 'read-only'
  );
}

/**
 * Vérifie si un utilisateur a accès complet à un projet via invitation
 */
export async function hasFullAccess(userId: string, projectId: string): Promise<boolean> {
  const invitations = getInvitations();
  
  return invitations.some(inv => 
    inv.invitedUser.id === userId &&
    inv.projectId === projectId &&
    inv.status === 'accepted' &&
    inv.accessLevel === 'full-access'
  );
}

/**
 * Récupère le niveau d'accès d'un utilisateur à un projet via invitation
 */
export async function getProjectAccessLevel(userId: string, projectId: string): Promise<'none' | 'read-only' | 'full-access'> {
  const invitations = getInvitations();
  
  const acceptedInvitation = invitations.find(inv => 
    inv.invitedUser.id === userId &&
    inv.projectId === projectId &&
    inv.status === 'accepted'
  );
  
  return acceptedInvitation ? acceptedInvitation.accessLevel : 'none';
}

/**
 * Obtient les statistiques des invitations
 */
export function getInvitationStats(invitations: ProjectInvitation[]): {
  total: number;
  pending: number;
  accepted: number;
  declined: number;
  expired: number;
} {
  return {
    total: invitations.length,
    pending: invitations.filter(inv => inv.status === 'pending').length,
    accepted: invitations.filter(inv => inv.status === 'accepted').length,
    declined: invitations.filter(inv => inv.status === 'declined').length,
    expired: invitations.filter(inv => inv.status === 'expired').length,
  };
}