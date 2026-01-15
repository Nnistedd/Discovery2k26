# 🧪 Scénarios de Test - Collaboration entre Admins

Ce document détaille les scénarios de test pour valider le système de collaboration entre admins.

---

## 📋 Pré-requis

### Données de Test Nécessaires

**Utilisateurs requis :**
- 1 Super Admin (pour créer les projets)
- Au moins 3 Admins (pour tester les invitations)
- 1 Client (pour valider les permissions)

**Projets requis :**
- Au moins 2 projets actifs
- Avec des admins participants différents

---

## 🎯 Scénario 1 : Invitation en Lecture Seule

### Objectif
Valider qu'un admin participant peut inviter un autre admin en lecture seule.

### Étapes

1. **Connexion en tant qu'Admin 1** (participant du projet "Infrastructure Mali")
   
2. **Navigation vers le projet**
   - Dashboard → Cliquer sur "Infrastructure Mali"
   
3. **Ouvrir l'onglet Collaborateurs**
   - Cliquer sur l'onglet "Collaborateurs" (icône Users)
   
4. **Vérifier les sections affichées**
   - ✅ Section "Admins participants" visible
   - ✅ Bouton "Inviter un admin" visible
   - ✅ Aucune section "Invitations en attente" (première fois)
   
5. **Cliquer sur "Inviter un admin"**
   - ✅ Dialog s'ouvre
   - ✅ Liste déroulante d'admins disponibles
   - ✅ Sélecteur de niveau d'accès (défaut: lecture seule)
   - ✅ Info-bulle explicative visible
   
6. **Sélectionner Admin 2**
   - Choisir "Admin 2" dans la liste
   - ✅ Nom et email s'affichent dans le select
   
7. **Laisser "Lecture seule" sélectionné**
   - Ne pas changer le niveau d'accès
   
8. **Cliquer sur "Envoyer l'invitation"**
   - ✅ Toast de confirmation "✅ Invitation envoyée à Admin 2"
   - ✅ Dialog se ferme
   - ✅ Section "Invitations en attente" apparaît
   - ✅ Admin 2 listé avec badge "En attente" orange
   - ✅ Badge "Lecture seule" avec icône Eye
   
9. **Se déconnecter**

10. **Connexion en tant qu'Admin 2**
    
11. **Vérifier la notification**
    - ✅ Badge de notification visible (1)
    - Cliquer sur l'icône de notifications
    - ✅ Notification "Invitation au projet Infrastructure Mali par Admin 1"
    
12. **Accepter l'invitation**
    - Cliquer sur la notification ou aller dans "Invitations aux projets"
    - ✅ Invitation visible dans l'onglet "Reçues"
    - Cliquer sur "Accepter"
    - ✅ Toast de confirmation
    - ✅ Statut passe à "Acceptée"
    
13. **Vérifier l'accès au projet**
    - Retour au Dashboard
    - ✅ Projet "Infrastructure Mali" visible dans la liste
    - Cliquer sur le projet
    - ✅ Détails du projet visibles
    - ✅ Livrables visibles
    - ❌ Bouton "Inviter un admin" NON visible
    - ✅ Alert "Permissions limitées" affiché
    
14. **Tenter de modifier (doit échouer)**
    - Essayer de modifier un livrable
    - ✅ Boutons d'édition désactivés ou absents
    - ✅ Message d'erreur si tentative

### Résultats Attendus
- ✅ Invitation créée et envoyée
- ✅ Notification reçue
- ✅ Invitation acceptée
- ✅ Accès en lecture seule fonctionnel
- ✅ Restrictions appliquées

---

## 🎯 Scénario 2 : Invitation en Accès Complet

### Objectif
Valider qu'un admin avec accès complet peut tout modifier sauf supprimer le projet.

### Étapes

1. **Connexion en tant qu'Admin 1** (participant du projet)
   
2. **Aller dans le projet** "Infrastructure Mali"
   
3. **Ouvrir l'onglet Collaborateurs**
   
4. **Cliquer sur "Inviter un admin"**
   
5. **Sélectionner Admin 3**
   
6. **Changer le niveau d'accès**
   - Cliquer sur le sélecteur de niveau d'accès
   - ✅ Deux options visibles : "Lecture seule" et "Accès complet"
   - Sélectionner "Accès complet"
   - ✅ Icône Edit visible
   - ✅ Description "Peut modifier le projet et créer/modifier des livrables"
   
7. **Envoyer l'invitation**
   - ✅ Toast de confirmation
   - ✅ Badge "Accès complet" avec icône Edit dans la liste d'attente
   
8. **Se déconnecter et connexion en tant qu'Admin 3**
   
9. **Accepter l'invitation**
   - ✅ Notification reçue
   - Accepter l'invitation
   - ✅ Admin 3 automatiquement ajouté aux participants du projet
   
10. **Vérifier les permissions**
    - Aller dans le projet
    - ✅ Onglet "Collaborateurs" visible
    - ✅ Bouton "Inviter un admin" visible
    - ✅ Admin 3 apparaît dans "Admins participants" (avec badge "Participant")
    
11. **Tester les modifications**
    - Essayer de créer un livrable
    - ✅ Bouton "Créer" visible et fonctionnel
    - Essayer de modifier un livrable
    - ✅ Boutons d'édition actifs
    - Essayer de supprimer le projet
    - ❌ Option non disponible (réservée Super Admin)

### Résultats Attendus
- ✅ Invitation avec accès complet envoyée
- ✅ Admin 3 ajouté automatiquement aux participants
- ✅ Toutes les permissions actives sauf suppression projet
- ✅ Badge "Participant" affiché

---

## 🎯 Scénario 3 : Annulation d'Invitation

### Objectif
Valider qu'un admin peut annuler une invitation en attente.

### Étapes

1. **Connexion en tant qu'Admin 1**
   
2. **Créer une invitation** pour Admin 4 (ne pas la faire accepter)
   
3. **Aller dans l'onglet Collaborateurs**
   
4. **Trouver la section "Invitations en attente"**
   - ✅ Admin 4 listé avec badge "En attente"
   
5. **Cliquer sur l'icône Corbeille** 🗑️
   - Confirmation browser native s'affiche
   - Confirmer
   
6. **Vérifier l'annulation**
   - ✅ Toast "Invitation annulée"
   - ✅ Admin 4 disparaît de la liste
   - ✅ Si c'était la seule invitation, la section disparaît
   
7. **Se déconnecter et connexion en tant qu'Admin 4**
   
8. **Vérifier les invitations**
   - Aller dans "Invitations aux projets"
   - ✅ L'invitation n'apparaît plus (ou statut "Annulée" si déjà vue)

### Résultats Attendus
- ✅ Invitation annulée côté émetteur
- ✅ Invitation supprimée de la liste
- ✅ Admin 4 n'a pas accès au projet

---

## 🎯 Scénario 4 : Permissions Restreintes

### Objectif
Valider qu'un admin en lecture seule ne peut pas inviter d'autres admins.

### Étapes

1. **Utiliser Admin 2** (qui a accepté une invitation en lecture seule au Scénario 1)
   
2. **Connexion en tant qu'Admin 2**
   
3. **Aller dans le projet** "Infrastructure Mali"
   
4. **Ouvrir l'onglet Collaborateurs**
   
5. **Vérifier l'interface**
   - ✅ Sections visibles : Admins participants, Collaborateurs invités
   - ✅ Admin 2 apparaît dans "Collaborateurs invités" avec badge "Lecture seule"
   - ❌ Bouton "Inviter un admin" NON visible
   - ✅ Alert amber affiché : "Permissions limitées"
   - ✅ Message : "Vous avez un accès en lecture seule. Seuls les admins participants peuvent inviter d'autres collaborateurs."
   
6. **Vérifier qu'aucune action d'invitation n'est possible**
   - Pas de bouton d'invitation
   - Pas d'accès au dialog d'invitation

### Résultats Attendus
- ✅ Interface en lecture seule
- ✅ Message d'information clair
- ✅ Aucune action d'invitation possible

---

## 🎯 Scénario 5 : Aucun Admin Disponible

### Objectif
Valider le message affiché quand tous les admins sont déjà sur le projet.

### Pré-requis
Créer un projet avec très peu d'admins disponibles, ou inviter tous les admins existants.

### Étapes

1. **Connexion en tant qu'Admin 1** (participant d'un projet)
   
2. **Inviter tous les admins disponibles** sur le projet
   
3. **Ouvrir l'onglet Collaborateurs**
   
4. **Vérifier l'interface**
   - ❌ Bouton "Inviter un admin" NON visible
   - ✅ Card avec icône AlertCircle affichée
   - ✅ Message : "Aucun admin disponible pour être invité"
   - ✅ Sous-message : "Tous les admins sont déjà participants ou invités sur ce projet"

### Résultats Attendus
- ✅ Message informatif clair
- ✅ Pas de bouton d'invitation affiché
- ✅ Design cohérent (card slate-50)

---

## 🎯 Scénario 6 : Expiration d'Invitation

### Objectif
Valider qu'une invitation expire après 7 jours.

### Étapes (Nécessite modification manuelle du localStorage)

1. **Créer une invitation** normalement
   
2. **Ouvrir la console du navigateur**
   
3. **Exécuter le code suivant** pour simuler une invitation expirée :
   ```javascript
   const invitations = JSON.parse(localStorage.getItem('luxdev_invitations'));
   if (invitations && invitations.length > 0) {
     // Modifier la date d'expiration de la dernière invitation
     invitations[invitations.length - 1].expiresAt = new Date(Date.now() - 1000).toISOString();
     localStorage.setItem('luxdev_invitations', JSON.stringify(invitations));
   }
   ```
   
4. **Rafraîchir la page**
   
5. **Connexion en tant que l'admin invité**
   
6. **Aller dans "Invitations aux projets"**
   
7. **Vérifier le statut**
   - ✅ Invitation marquée comme "Expirée"
   - ✅ Badge gris avec icône AlertCircle
   - ❌ Boutons "Accepter"/"Refuser" désactivés ou absents
   - ✅ Message expliquant l'expiration

### Résultats Attendus
- ✅ Statut "Expirée" automatique
- ✅ Actions d'acceptation/refus désactivées
- ✅ Message clair

---

## 🎯 Scénario 7 : Multi-Projets

### Objectif
Valider qu'un admin peut être invité sur plusieurs projets différents.

### Étapes

1. **Créer 2 projets différents** : "Projet A" et "Projet B"
   - Projet A : Admin 1 participant
   - Projet B : Admin 2 participant
   
2. **Admin 1 invite Admin 3** sur Projet A (accès complet)
   
3. **Admin 2 invite Admin 3** sur Projet B (lecture seule)
   
4. **Connexion en tant qu'Admin 3**
   
5. **Vérifier les notifications**
   - ✅ 2 notifications d'invitation
   - ✅ Chacune identifie clairement le projet et l'émetteur
   
6. **Accepter les deux invitations**
   - ✅ Les deux acceptations fonctionnent
   
7. **Vérifier le Dashboard**
   - ✅ Projet A et Projet B visibles dans la liste des projets
   
8. **Vérifier les permissions**
   - Projet A : ✅ Accès complet (boutons d'édition actifs)
   - Projet B : ✅ Lecture seule (alert "Permissions limitées")

### Résultats Attendus
- ✅ Invitations multiples gérées correctement
- ✅ Niveaux d'accès indépendants par projet
- ✅ Affichage correct dans le dashboard

---

## 🎯 Scénario 8 : Super Admin

### Objectif
Valider que le Super Admin voit tout et peut tout faire.

### Étapes

1. **Connexion en tant que Super Admin**
   
2. **Aller dans n'importe quel projet**
   
3. **Ouvrir l'onglet Collaborateurs**
   
4. **Vérifier les permissions**
   - ✅ Toutes les sections visibles
   - ✅ Bouton "Inviter un admin" visible
   - ✅ Peut inviter sur tous les projets
   - ✅ Voit tous les collaborateurs de tous les projets
   
5. **Créer une invitation**
   - ✅ Fonctionne normalement
   - ✅ Peut choisir tous les niveaux d'accès

### Résultats Attendus
- ✅ Super Admin a tous les droits
- ✅ Peut inviter sur tous les projets
- ✅ Pas de restrictions

---

## 📊 Checklist Globale de Test

### Interface Utilisateur
- [ ] Onglet "Collaborateurs" visible (pour admin/super-admin)
- [ ] Onglet caché pour les clients
- [ ] Icône Users bien affichée
- [ ] Sections correctement organisées
- [ ] Avatars avec initiales correctes
- [ ] Badges de couleur appropriée
- [ ] Hover states fonctionnels
- [ ] Dialog responsive

### Fonctionnalités
- [ ] Invitation en lecture seule fonctionne
- [ ] Invitation en accès complet fonctionne
- [ ] Annulation d'invitation fonctionne
- [ ] Acceptation d'invitation fonctionne
- [ ] Refus d'invitation fonctionne
- [ ] Expiration automatique après 7 jours
- [ ] Notifications envoyées correctement
- [ ] Toast messages appropriés

### Permissions
- [ ] Admins participants peuvent inviter
- [ ] Admins en lecture seule ne peuvent pas inviter
- [ ] Super Admin peut tout faire
- [ ] Clients ne voient pas l'onglet
- [ ] Accès complet = toutes actions sauf suppression projet
- [ ] Lecture seule = consultation uniquement

### Sécurité
- [ ] Impossible de s'auto-inviter
- [ ] Impossible d'inviter un participant existant
- [ ] Impossible d'inviter quelqu'un déjà invité
- [ ] Validation côté client et serveur
- [ ] Données stockées correctement dans localStorage

### UX/UI
- [ ] Messages d'erreur clairs
- [ ] Feedback immédiat (toast)
- [ ] Animations fluides
- [ ] Design cohérent avec la charte LuxDev
- [ ] Responsive sur mobile/tablette/desktop
- [ ] Accessibilité (contraste, focus states)

---

## 🐛 Bugs Connus à Surveiller

- [ ] Rafraîchissement de la liste après action
- [ ] Gestion des doublons d'invitation
- [ ] Performance avec beaucoup d'admins
- [ ] Synchronisation multi-onglets
- [ ] Gestion des races conditions

---

## 📝 Notes de Test

### Environnement
- Navigateur : 
- Version : 
- OS : 
- Date : 

### Résultats
- Tests réussis : __ / 8
- Bugs trouvés : 
- Améliorations suggérées : 

---

**Version** : 1.2.0  
**Testeur** : _______________  
**Date** : _______________
