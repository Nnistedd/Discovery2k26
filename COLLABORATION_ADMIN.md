# Système de Collaboration entre Admins

## Vue d'ensemble

Cette fonctionnalité permet aux **Admins participants** d'inviter d'autres Admins sur leurs projets pour faciliter les collaborations de dernière minute. Le système offre deux niveaux d'accès distincts pour une gestion flexible des permissions.

## Fonctionnalités clés

### 1. Invitations de collaboration

Les Admins participants d'un projet peuvent inviter d'autres Admins avec deux niveaux d'accès :

#### **Lecture seule (Read-Only)**
- Consultation du projet et de tous ses livrables
- Téléchargement des fichiers
- Visualisation des informations du projet
- **Aucune modification possible**

#### **Accès complet (Full-Access)**
- Toutes les permissions de "Lecture seule"
- Modification du projet et de ses détails
- Création, modification et suppression de livrables
- Upload de fichiers
- Gestion équivalente à un Admin participant
- **Ne peut pas supprimer le projet** (réservé au Super Admin)

### 2. Interface de gestion des collaborateurs

L'interface se trouve dans la page de détail du projet, accessible via l'onglet **"Collaborateurs"**.

#### Sections de l'interface :

**A. Admins participants**
- Liste des admins ayant un accès permanent au projet
- Badge "Participant" pour identification
- Icône Shield (bouclier) bleu

**B. Collaborateurs invités**
- Liste des admins ayant accepté une invitation
- Badge indiquant le niveau d'accès (Lecture seule / Accès complet)
- Avatar avec code couleur (vert) pour distinction visuelle

**C. Invitations en attente**
- Liste des invitations envoyées en attente de réponse
- Possibilité d'annuler une invitation en attente
- Badge de statut orange "En attente"
- Affichage du niveau d'accès prévu

### 3. Processus d'invitation

1. **L'Admin participant** ouvre l'onglet "Collaborateurs"
2. Clique sur le bouton **"Inviter un admin"**
3. Sélectionne un admin dans la liste déroulante
4. Choisit le niveau d'accès :
   - **Lecture seule** : Pour consultation uniquement
   - **Accès complet** : Pour collaboration active
5. Clique sur **"Envoyer l'invitation"**
6. L'admin invité reçoit une notification
7. L'admin invité accepte ou refuse l'invitation
8. Si acceptée avec accès complet, l'admin est automatiquement ajouté aux participants du projet

## Permissions et restrictions

### Qui peut inviter ?

✅ **Peuvent inviter :**
- Super Admin (tous les projets)
- Admins participants du projet

❌ **Ne peuvent PAS inviter :**
- Admins avec accès en lecture seule
- Clients
- Admins n'ayant aucun lien avec le projet

### Restrictions d'invitation

- Un admin ne peut pas s'inviter lui-même
- Un admin ne peut pas inviter un admin déjà participant
- Un admin ne peut pas inviter un admin déjà invité (en attente ou accepté)

## Notifications

Le système envoie automatiquement des notifications :

1. **Notification d'invitation** : Envoyée à l'admin invité
2. **Notification d'acceptation** : (À implémenter) Envoyée à l'admin qui a invité
3. **Notification de refus** : (À implémenter) Envoyée à l'admin qui a invité

## Gestion des invitations

### Actions disponibles

**Pour l'émetteur (Admin qui invite) :**
- Voir toutes les invitations envoyées
- Annuler une invitation en attente
- Voir le statut de chaque invitation

**Pour le destinataire (Admin invité) :**
- Accepter une invitation (dans la page "Invitations aux projets")
- Refuser une invitation
- Voir les détails de l'invitation (niveau d'accès, émetteur, date d'expiration)

### Expiration des invitations

- Durée de validité : **7 jours**
- Statut automatique "Expirée" après ce délai
- Les invitations expirées ne peuvent plus être acceptées

## Cas d'usage

### Scénario 1 : Consultation rapide
Un Admin a besoin de l'avis d'un collègue sur un projet en cours.
→ **Solution** : Invitation en "Lecture seule" pour consultation ponctuelle.

### Scénario 2 : Collaboration urgente
Un Admin part en congé et a besoin d'un remplaçant pour gérer le projet.
→ **Solution** : Invitation en "Accès complet" pour gestion temporaire complète.

### Scénario 3 : Équipe multi-admins
Plusieurs admins travaillent ensemble sur un projet complexe.
→ **Solution** : Tous ajoutés comme participants dès la création ou invités en "Accès complet".

## Intégration avec le système existant

### Compatibilité avec le système d'isolation des données

Le système de collaboration respecte intégralement le système d'isolation :
- Fonction `filterProjectsByPermissions()` prend en compte les invitations acceptées
- Fonction `canViewProject()` vérifie les accès via invitation
- Fonction `canEditProject()` distingue lecture seule et accès complet
- Fonction `getProjectAccessLevel()` retourne le niveau d'accès exact

### Stockage des données

Les invitations sont stockées dans le localStorage sous la clé :
```
luxdev_invitations
```

Structure d'une invitation :
```typescript
{
  id: string;
  projectId: string;
  projectName: string;
  invitedBy: { id, name, email };
  invitedUser: { id, name, email, role };
  status: 'pending' | 'accepted' | 'declined' | 'expired';
  accessLevel: 'read-only' | 'full-access';
  createdAt: string;
  expiresAt: string;
  respondedAt?: string;
}
```

## Composants UI

### ProjectCollaborators.tsx
Composant principal de gestion des collaborateurs :
- Affichage des trois catégories (participants, invités, en attente)
- Dialog d'invitation
- Badges de statut et d'accès
- Actions d'annulation

### Intégration dans ProjectDetail.tsx
- Nouvel onglet "Collaborateurs" dans les Tabs
- Icône Users pour identification rapide
- Visible uniquement pour Super Admin et Admins

## Messages d'information

### Alertes contextuelles

**Permissions limitées** (pour admins en lecture seule) :
> "Vous avez un accès en lecture seule. Seuls les admins participants peuvent inviter d'autres collaborateurs."

**Aucun admin disponible** :
> "Aucun admin disponible pour être invité. Tous les admins sont déjà participants ou invités sur ce projet."

**Explication des niveaux d'accès** (dans le dialog d'invitation) :
- Lecture seule : Consultation du projet et téléchargement de fichiers uniquement
- Accès complet : Toutes les actions sauf la suppression du projet

## Évolutions futures possibles

1. **Notifications email** : Alertes email en plus des notifications in-app
2. **Durée d'expiration personnalisable** : Permettre de définir la durée de validité
3. **Invitations pour clients** : Étendre le système aux clients (lecture seule uniquement)
4. **Historique des collaborations** : Traçabilité complète des accès
5. **Révocation d'accès** : Permettre de révoquer un accès accordé
6. **Rappels automatiques** : Relances pour invitations en attente
7. **Statistiques de collaboration** : Dashboard des collaborations actives

## Notes techniques

- Le composant utilise les hooks React standards (useState, useEffect)
- Toutes les opérations sont asynchrones pour compatibilité future avec Supabase
- Les notifications utilisent le système Sonner déjà en place
- Les icônes proviennent de lucide-react
- Le design suit la charte graphique LuxDev (bleu/gris/blanc)

## Support et maintenance

Pour toute question ou problème concernant cette fonctionnalité :
1. Vérifier les permissions de l'utilisateur actuel
2. Consulter les logs console pour les erreurs d'invitation
3. Vérifier l'état des invitations dans localStorage
4. S'assurer que le projet existe et que l'utilisateur y a accès
