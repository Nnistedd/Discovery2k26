// Système de permissions et contrôle d'accès
import { User, Project, Deliverable } from './local-db';
import { getProjectAccessLevel } from './invitation-service';

export type UserRole = 'super-admin' | 'admin' | 'client';

/**
 * Vérifie si l'utilisateur peut voir un projet
 */
export async function canViewProject(user: User, project: Project): Promise<boolean> {
  // Super admin peut tout voir
  if (user.role === 'super-admin') {
    return true;
  }

  // Admin et Client peuvent voir les projets dont ils sont participants
  if (project.participants.includes(user.id)) {
    return true;
  }

  // Pour les admins, vérifier s'ils ont un accès via invitation
  if (user.role === 'admin') {
    const accessLevel = await getProjectAccessLevel(user.id, project.id);
    return accessLevel !== 'none';
  }

  return false;
}

/**
 * Vérifie si l'utilisateur peut modifier un projet
 */
export async function canEditProject(user: User, project: Project): Promise<boolean> {
  // Super admin peut tout modifier
  if (user.role === 'super-admin') {
    return true;
  }

  // Admin participant peut modifier
  if (user.role === 'admin' && project.participants.includes(user.id)) {
    return true;
  }

  // Admin avec accès complet via invitation peut modifier
  if (user.role === 'admin') {
    const accessLevel = await getProjectAccessLevel(user.id, project.id);
    return accessLevel === 'full-access';
  }

  // Client ne peut pas modifier les projets
  return false;
}

/**
 * Vérifie si l'utilisateur peut supprimer un projet
 */
export function canDeleteProject(user: User, project: Project): boolean {
  // Seul le super admin peut supprimer des projets
  return user.role === 'super-admin';
}

/**
 * Vérifie si l'utilisateur peut créer un projet
 */
export function canCreateProject(user: User): boolean {
  // Seul le super admin peut créer des projets
  return user.role === 'super-admin';
}

/**
 * Vérifie si l'utilisateur peut voir un livrable
 */
export async function canViewDeliverable(user: User, deliverable: Deliverable, project: Project): Promise<boolean> {
  // Super admin peut tout voir
  if (user.role === 'super-admin') {
    return true;
  }

  // Vérifier d'abord si l'utilisateur a accès au projet
  const hasProjectAccess = await canViewProject(user, project);
  if (!hasProjectAccess) {
    return false;
  }

  // Admin peut voir tous les livrables de ses projets
  if (user.role === 'admin') {
    return true;
  }

  // Client peut voir seulement ses livrables assignés
  if (user.role === 'client') {
    return deliverable.responsibleId === user.id;
  }

  return false;
}

/**
 * Vérifie si l'utilisateur peut modifier un livrable
 */
export async function canEditDeliverable(user: User, deliverable: Deliverable, project: Project): Promise<boolean> {
  // Super admin peut tout modifier
  if (user.role === 'super-admin') {
    return true;
  }

  // Vérifier d'abord si l'utilisateur a accès au projet
  const hasProjectAccess = await canViewProject(user, project);
  if (!hasProjectAccess) {
    return false;
  }

  // Admin participant peut modifier
  if (user.role === 'admin' && project.participants.includes(user.id)) {
    return true;
  }

  // Admin avec accès complet peut modifier
  if (user.role === 'admin') {
    const accessLevel = await getProjectAccessLevel(user.id, project.id);
    return accessLevel === 'full-access';
  }

  // Client ne peut pas modifier les livrables (seulement uploader)
  return false;
}

/**
 * Vérifie si l'utilisateur peut supprimer un livrable
 */
export async function canDeleteDeliverable(user: User, deliverable: Deliverable, project: Project): Promise<boolean> {
  // Super admin peut tout supprimer
  if (user.role === 'super-admin') {
    return true;
  }

  // Admin participant peut supprimer
  if (user.role === 'admin' && project.participants.includes(user.id)) {
    return true;
  }

  // Admin avec accès complet peut supprimer
  if (user.role === 'admin') {
    const accessLevel = await getProjectAccessLevel(user.id, project.id);
    return accessLevel === 'full-access';
  }

  // Client ne peut pas supprimer
  return false;
}

/**
 * Vérifie si l'utilisateur peut créer un livrable
 */
export async function canCreateDeliverable(user: User, project: Project): Promise<boolean> {
  // Super admin peut toujours créer
  if (user.role === 'super-admin') {
    return true;
  }

  // Admin participant peut créer
  if (user.role === 'admin' && project.participants.includes(user.id)) {
    return true;
  }

  // Admin avec accès complet peut créer
  if (user.role === 'admin') {
    const accessLevel = await getProjectAccessLevel(user.id, project.id);
    return accessLevel === 'full-access';
  }

  // Client ne peut pas créer de livrables
  return false;
}

/**
 * Vérifie si l'utilisateur peut uploader un fichier pour un livrable
 */
export async function canUploadFile(user: User, deliverable: Deliverable, project: Project): Promise<boolean> {
  // Vérifier d'abord si l'utilisateur a accès au livrable
  const canView = await canViewDeliverable(user, deliverable, project);
  if (!canView) {
    return false;
  }

  // Super admin peut uploader
  if (user.role === 'super-admin') {
    return true;
  }

  // Admin participant ou avec accès complet peut uploader
  if (user.role === 'admin') {
    if (project.participants.includes(user.id)) {
      return true;
    }
    const accessLevel = await getProjectAccessLevel(user.id, project.id);
    return accessLevel === 'full-access';
  }

  // Client peut uploader seulement pour ses livrables assignés
  if (user.role === 'client' && deliverable.responsibleId === user.id) {
    return true;
  }

  return false;
}

/**
 * Vérifie si l'utilisateur peut télécharger un fichier
 */
export async function canDownloadFile(user: User, deliverable: Deliverable, project: Project): Promise<boolean> {
  // Tout le monde peut télécharger les fichiers des livrables qu'ils peuvent voir
  return await canViewDeliverable(user, deliverable, project);
}

/**
 * Vérifie si l'utilisateur peut gérer les utilisateurs
 */
export function canManageUsers(user: User): boolean {
  // Seul le super admin peut gérer les utilisateurs
  return user.role === 'super-admin';
}

/**
 * Vérifie si l'utilisateur peut voir les utilisateurs
 */
export function canViewUsers(user: User): boolean {
  // Super admin et admin peuvent voir les utilisateurs
  return user.role === 'super-admin' || user.role === 'admin';
}

/**
 * Filtre les projets selon les permissions de l'utilisateur
 */
export async function filterProjectsByPermissions(user: User, projects: Project[]): Promise<Project[]> {
  if (user.role === 'super-admin') {
    return projects;
  }

  // Filtrer les projets de manière asynchrone
  const results = await Promise.all(
    projects.map(async (project) => {
      const canView = await canViewProject(user, project);
      return canView ? project : null;
    })
  );

  return results.filter((p): p is Project => p !== null);
}

/**
 * Filtre les livrables selon les permissions de l'utilisateur
 */
export async function filterDeliverablesByPermissions(
  user: User,
  deliverables: Deliverable[],
  projects: Project[]
): Promise<Deliverable[]> {
  const results = await Promise.all(
    deliverables.map(async (deliverable) => {
      const project = projects.find((p) => p.id === deliverable.projectId);
      if (!project) return null;

      const canView = await canViewDeliverable(user, deliverable, project);
      return canView ? deliverable : null;
    })
  );

  return results.filter((d): d is Deliverable => d !== null);
}

/**
 * Vérifie si l'utilisateur a accès aux paramètres avancés
 */
export function canAccessAdminSettings(user: User): boolean {
  return user.role === 'super-admin' || user.role === 'admin';
}

/**
 * Vérifie si l'utilisateur peut voir les statistiques globales
 */
export function canViewGlobalStats(user: User): boolean {
  return user.role === 'super-admin';
}

/**
 * Vérifie si l'utilisateur peut accéder aux templates d'emails
 */
export function canManageEmailTemplates(user: User): boolean {
  return user.role === 'super-admin';
}

/**
 * Récupère le message d'erreur approprié pour une action non autorisée
 */
export function getPermissionErrorMessage(action: string): string {
  const messages: Record<string, string> = {
    viewProject: "Vous n'avez pas accès à ce projet",
    editProject: "Vous n'avez pas la permission de modifier ce projet",
    deleteProject: 'Seul le super admin peut supprimer des projets',
    createProject: 'Seul le super admin peut créer des projets',
    viewDeliverable: "Vous n'avez pas accès à ce livrable",
    editDeliverable: "Vous n'avez pas la permission de modifier ce livrable",
    deleteDeliverable: 'Vous n\'avez pas la permission de supprimer ce livrable',
    createDeliverable: "Vous n'avez pas la permission de créer des livrables",
    uploadFile: "Vous n'avez pas la permission d'uploader ce fichier",
    manageUsers: 'Seul le super admin peut gérer les utilisateurs',
  };

  return messages[action] || "Vous n'avez pas la permission d'effectuer cette action";
}