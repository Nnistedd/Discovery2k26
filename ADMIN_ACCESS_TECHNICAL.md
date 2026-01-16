# 📚 Guide Technique - Gestion des Accès Admins

## API Utilisées

### `permissions.ts`

#### `canInviteAdminToProject()`
```typescript
export async function canInviteAdminToProject(
  user: User, 
  project: Project
): Promise<boolean>
```

**Détails :**
- Vérifie si un utilisateur peut inviter d'autres admins sur un projet
- Retourne `true` si l'utilisateur a les permissions, `false` sinon
- Supporté pour : Super Admin, Admin, Project Collaborators

**Exemple :**
```typescript
const canInvite = await canInviteAdminToProject(currentUser, project);
if (canInvite) {
  // Afficher le bouton d'invitation
}
```

---

### `invitation-service.ts`

#### `createProjectInvitation()`
```typescript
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
  accessLevel?: 'read-only' | 'full-access';
}): Promise<ProjectInvitation>
```

**Crée une nouvelle invitation.**

---

#### `getUserInvitations()`
```typescript
export async function getUserInvitations(userId: string): Promise<{
  received: ProjectInvitation[];
  sent: ProjectInvitation[];
}>
```

**Récupère les invitations reçues et envoyées.**

---

#### `cancelInvitation()`
```typescript
export async function cancelInvitation(
  invitationId: string, 
  currentUserId: string
): Promise<boolean>
```

**Annule une invitation en attente.**

---

## Composants

### `AdminProjectAccess`

**Props :**
```typescript
interface AdminProjectAccessProps {
  currentUser: User;
  allUsers: User[];
}
```

**Fonctionnalités :**
- Liste tous les projets où l'utilisateur peut inviter
- Permet d'ajouter des admins à un projet
- Affiche les invitations en attente
- Permet d'annuler les invitations

**Utilisation :**
```tsx
<AdminProjectAccess 
  currentUser={currentUser} 
  allUsers={allUsers} 
/>
```

---

### `ProjectCollaborators`

**Modifications :**
- Maintenant utilise `canInviteAdminToProject()` de manière asynchrone
- Affiche un message amélioré si l'utilisateur n'a pas les permissions
- Supporte les Super Admins pour inviter sur tous les projets

---

## Types

### `ProjectInvitation`
```typescript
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
  accessLevel: 'read-only' | 'full-access';
  createdAt: string;
  expiresAt: string;
  respondedAt?: string;
}
```

---

## Flux d'Exécution

### Étape 1 : Vérifier les permissions
```typescript
const canInvite = await canInviteAdminToProject(currentUser, project);
```

### Étape 2 : Créer une invitation
```typescript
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
  accessLevel: 'full-access'
});
```

### Étape 3 : Notifier l'admin
```typescript
await notifyProjectInvitation(
  selectedAdmin.id,
  currentUser.name,
  project.name,
  invitation.id
);
```

### Étape 4 : L'admin accepte
```typescript
const acceptedInvitation = await acceptInvitation(invitationId);
```

### Étape 5 : Accès est accordé
L'admin peut maintenant voir le projet dans ses projets en utilisant `filterProjectsByPermissions()`.

---

## Hooks de Notification

Les notifications sont envoyées via `notification-service.ts` :

```typescript
await notifyProjectInvitation(
  invitedUserId: string,
  invitedByName: string,
  projectName: string,
  invitationId: string
)
```

---

## Stockage des Données

Les invitations sont stockées en **localStorage** avec la clé :
```
luxdev_invitations
```

Format :
```json
[
  {
    "id": "1704067200000-abc123def45",
    "projectId": "proj-1",
    "projectName": "Projet X",
    "invitedBy": {
      "id": "user-1",
      "name": "Marie Dubois",
      "email": "marie@luxtrack.com"
    },
    "invitedUser": {
      "id": "user-2",
      "name": "Sophie Martin",
      "email": "sophie@luxtrack.com",
      "role": "admin"
    },
    "status": "pending",
    "accessLevel": "full-access",
    "createdAt": "2024-01-01T10:00:00Z",
    "expiresAt": "2024-01-08T10:00:00Z"
  }
]
```

---

## Intégration dans App.tsx

La page 'admin-access' est intégrée dans le switch de `renderPage()` :

```typescript
case 'admin-access':
  const mockUsers = [...]; // Données mockées
  const currentUserData = {...}; // Utilisateur actuel
  return <AdminProjectAccess currentUser={currentUserData} allUsers={mockUsers} />;
```

---

## Navigation depuis la Sidebar

L'option "Accès Admins" (Super Admin) ou "Ajouter Admins" (Admin) dans la sidebar navigate vers la page 'admin-access'.

---

## Tests Recommandés

1. **Vérification des permissions**
   - [ ] Super Admin peut inviter sur tous les projets
   - [ ] Admin participant peut inviter sur ses projets
   - [ ] Admin avec accès complet peut inviter
   - [ ] Admin en lecture seule ne peut pas inviter

2. **Création d'invitations**
   - [ ] Invitation créée avec le bon niveau d'accès
   - [ ] Notification envoyée à l'admin
   - [ ] Invitation visible dans les invitations envoyées

3. **Annulation d'invitations**
   - [ ] Invitation annulée correctement
   - [ ] Statut mis à jour
   - [ ] Possibilité de renvoyer une nouvelle invitation

4. **Interface utilisateur**
   - [ ] Affichage correct des projets
   - [ ] Boutons actifs/inactifs selon les permissions
   - [ ] Filtrage et recherche fonctionnent

---

## Dépannage

### L'invitation n'apparaît pas
- Vérifier que `localStorage` n'est pas plein
- Vérifier les permissions avec `canInviteAdminToProject()`
- Vérifier que l'admin existe dans la liste

### L'admin n'a pas d'accès
- Vérifier que l'invitation a été acceptée
- Vérifier le statut dans `getUserInvitations()`
- Vérifier que le projet est bien inclus dans `filterProjectsByPermissions()`

### Les données ne se mettent pas à jour
- Rafraîchir la page
- Vérifier la console pour les erreurs
- Vérifier les données dans localStorage

---

## Améliorations Futures

1. **Persistance en base de données** - Remplacer localStorage par une vraie BDD
2. **Notifications par email** - Implémenter l'envoi d'emails
3. **Modification des permissions** - Permettre de changer le niveau d'accès post-invitation
4. **Bulk actions** - Ajouter plusieurs admins à la fois
5. **Historique** - Garder trace des invitations acceptées/refusées
6. **Expiration flexible** - Permettre au Super Admin de configurer la durée d'expiration

