# 🎯 Exemples d'Utilisation - Gestion des Accès Admins

## Scenario 1: Super Admin invite Admin sur tous les projets

### Situation
Super Admin Marie doit ajouter Admin Alex à 3 projets : "Site Web", "E-commerce", "Mobile App"

### Étapes
1. Marie se connecte → Dashboard Super Admin
2. Clique sur "Accès Admins" dans la sidebar
3. La page affiche tous les projets
4. Pour "Site Web" :
   - Clique sur "Ajouter admin"
   - Sélectionne "Alex" 
   - Choisit "Accès complet"
   - Clique "Envoyer l'invitation"
   - ✅ Invitation envoyée

5. Répète pour "E-commerce" et "Mobile App"
6. Les 3 invitations sont visibles dans "Invitations envoyées"

### Résultat
- Alex reçoit 3 notifications
- Alex peut voir et accepter les 3 invitations
- Une fois acceptées, Alex voit les 3 projets dans sa liste

---

## Scenario 2: Admin ajoute un collaborateur en lecture seule

### Situation
Admin Sophie travaille sur "Project X" et doit partager certaines informations avec Admin Bob.
Elle veut que Bob ne puisse que consulter (lecture seule).

### Étapes
1. Sophie se connecte → Dashboard Admin
2. Accède au "Project X" via "Mes Projets"
3. Clique sur l'onglet "Collaborateurs"
4. Clique "Inviter un admin"
5. Choisit "Bob" parmi les admins disponibles
6. Sélectionne "Lecture seule"
7. Clique "Envoyer l'invitation"
8. ✅ Invitation envoyée

### Résultat
- Bob reçoit une notification pour "Project X"
- Bob peut voir le projet mais ne peut pas modifier
- Bob peut télécharger les fichiers uniquement

---

## Scenario 3: Admin en accès complet invite et revoke

### Situation
Admin Tom a été invité avec "Accès complet" sur "Project Y".
Il veut ajouter Admin Lisa, mais change d'avis et l'annule.

### Étapes
1. Tom se connecte → "Ajouter Admins" (Sidebar)
2. Sélectionne "Project Y"
3. Clique "Ajouter admin"
4. Sélectionne "Lisa"
5. Choisit "Accès complet"
6. Clique "Envoyer l'invitation"
7. ✅ Invitation envoyée → "Invitations envoyées" affiche Lisa

8. 5 minutes plus tard, Tom change d'avis
9. Trouve l'invitation de Lisa pour "Project Y"
10. Clique sur l'icône Corbeille
11. ✅ Invitation annulée

### Résultat
- Lisa a bien reçu la notification
- Lisa peut voir l'invitation (si elle l'a acceptée avant l'annulation)
- Nouvelle invitation peut être envoyée après l'annulation

---

## Scenario 4: Interface Responsive - Mobile

### Situation
Super Admin Marie utilise un smartphone pour gérer les admins.

### Navigation
1. Ouvre LuxTrack sur mobile
2. Sidebar collapse par défaut
3. Clique l'icône hamburger
4. Voit "Accès Admins" dans le menu
5. Clique et accède à la page
6. Liste des projets est responsive
7. Peut sélectionner les projets et inviter

### Fonctionnalités disponibles
- ✅ Recherche par nom de projet
- ✅ Dialogue d'invitation responsive
- ✅ Badges et statuts visibles
- ✅ Tous les boutons accessibles

---

## Scenario 5: Gestion des refus et expirations

### Situation
Admin Alice reçoit 2 invitations : 
- "Project A" en accès complet
- "Project B" en lecture seule

Mais elle refuse "Project A" et ignore "Project B".

### Étapes (Alice)
1. Alice reçoit les notifications
2. Va à "ProjectInvitations" pour voir ses invitations reçues
3. Pour "Project A" : Clique "Refuser"
   - ✅ Statut passe à "Refusée"
4. Pour "Project B" : Ne rien faire
   - Après 7 jours, statut passe à "Expirée"

### Résultat (côté Sophie/Marie)
1. Vont à "Ajouter Admins"
2. Voient "Project A" → Invitation refusée (badge rouge)
3. Voient "Project B" → Invitation expirée (badge gris)
4. Peuvent renvoyer des invitations

---

## Scenario 6: Super Admin voit tous les admins

### Situation
Super Admin Marie veut avoir une vue d'ensemble de qui travaille sur quel projet.

### Interface "Accès Admins"
```
Affiche pour chaque projet:
- Admins participants (permanents)
  ✓ Admin 1 - Participant
  ✓ Admin 2 - Participant

- Invitations actives
  ⏳ Admin 3 - En attente
  ✓ Admin 4 - Acceptée
```

### Avantages
- Marie voir rapidement qui travaille où
- Marie peut ajouter ou annuler des invitations
- Marie peut filtrer/rechercher les projets
- Marie peut voir l'historique des invitations

---

## Scenario 7: Chaîne d'invitations (Transitivité)

### Situation
- Super Admin Marie invite Admin Alex sur tous les projets
- Admin Alex (maintenant accès complet) invite Admin Bob sur "Project X"
- Bob accepte l'invitation

### Hiérarchie des permissions
```
Marie (Super Admin)
  └─ Invite Alex avec accès complet sur Project X
      └─ Alex (Admin, accès complet) 
          └─ Invite Bob avec accès complet
              └─ Bob a maintenant accès complet sur Project X
```

### Résultat
- Marie peut voir toute la chaîne
- Alex voit Bob comme collaborateur
- Bob voit Project X comme projet collaboratif

---

## Scenario 8: Limites de permissions

### Situation
Admin Charlie a un accès "Lecture seule" sur "Project Y"

### Ce que Charlie NE peut pas faire
1. ❌ Inviter d'autres admins (bouton désactivé)
2. ❌ Créer des livrables
3. ❌ Modifier le projet
4. ❌ Uploader des fichiers (sauf via email)

### Message affiché
```
⚠️ Permissions limitées
Vous avez un accès en lecture seule. Seuls les admins 
participants peuvent inviter d'autres collaborateurs.
```

### Ce que Charlie CAN faire
1. ✅ Voir tous les livrables du projet
2. ✅ Télécharger les fichiers
3. ✅ Consulter l'historique
4. ✅ Voir qui d'autre a accès

---

## Scenario 9: Auto-invitation Bug Prevention

### Situation
Admin Dave essaie de s'inviter lui-même sur un projet.

### Résultat
```
L'interface exclut automatiquement:
- Dave de la liste des admins disponibles
- Les admins déjà participants
- Les admins avec invitations en attente
```

✅ **Prévention de bug** - Impossible de s'auto-inviter

---

## Scenario 10: Intégration avec ProjectCollaborators

### Situation
Super Admin Marie accède à "Project X" via ProjectDetail

### Affichage
```
Admins participants (accès permanent):
  ✓ Admin 1 (Participant)
  ✓ Admin 2 (Participant)

Collaborateurs invités:
  ✓ Admin 3 - Accès complet (Acceptée)
  ✓ Admin 4 - Lecture seule (Acceptée)

Invitations en attente:
  ⏳ Admin 5 - Accès complet (En attente)
  ⏳ Admin 6 - Lecture seule (En attente)

Bouton [Inviter un admin] - Active si permissions OK
```

### Avantages
- Chaque projet peut gérer ses collaborateurs individuellement
- ProjectCollaborators et AdminProjectAccess sont complémentaires
- Vue d'ensemble complète

---

## Permissions par Rôle - Tableau Complet

| Action | Super Admin | Admin (Participant) | Admin (Accès Complet) | Admin (Lecture Seule) |
|--------|-----------|-------------------|-------------------|-------------------|
| Voir projet | ✅ | ✅ | ✅ | ✅ |
| Modifier projet | ✅ | ✅ | ✅ | ❌ |
| Créer livrable | ✅ | ✅ | ✅ | ❌ |
| Uploader fichier | ✅ | ✅ | ✅ | ❌ |
| Supprimer projet | ✅ | ❌ | ❌ | ❌ |
| Inviter admin | ✅ (tous) | ✅ (sur ce projet) | ✅ (sur ce projet) | ❌ |
| Voir invitations | ✅ | ✅ | ✅ | ✅ |
| Ajouter dans participants | ✅ | ❌ | ❌ | ❌ |

---

## Messages de Feedback

### Succès
```
✅ Invitation envoyée à Sophie Martin
✅ Invitation annulée
✅ Admin ajouté au projet
```

### Erreurs
```
❌ Veuillez sélectionner un projet et un admin
❌ Admin introuvable
❌ Projet introuvable
❌ Vous n'avez pas la permission d'inviter cet admin
```

### Avertissements
```
⚠️ Permissions limitées - Seuls les admins participants peuvent inviter
⚠️ Aucun admin disponible pour être invité
⚠️ Cette invitation a expiré
```

---

## Flux Complet en GIF

```
1. Admin ouvre LuxTrack
   ↓ (Sidebar)
2. Clique "Ajouter Admins"
   ↓
3. Voit la liste des projets
   ↓ (Recherche/Filtre)
4. Sélectionne un projet
   ↓ (Clique "Ajouter admin")
5. Dialogue d'invitation s'ouvre
   ↓
6. Choisit admin + niveau d'accès
   ↓ (Clique "Envoyer")
7. Invitation est créée et notifiée
   ↓
8. Admin reçoit notification
   ↓
9. Admin accepte/refuse
   ↓
10. Accès est accordé ou refusé
```

