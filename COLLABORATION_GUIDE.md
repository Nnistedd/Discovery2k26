# 🤝 Guide de Collaboration entre Admins - DeliverTrack

## Vue d'ensemble

Le système de collaboration DeliverTrack permet aux administrateurs d'inviter d'autres administrateurs à collaborer sur leurs projets avec deux niveaux d'accès distincts : **Lecture seule** ou **Accès complet**.

---

## 📋 Types d'accès

### 1. 📖 Lecture seule (Read-Only)

L'admin invité peut :
- ✅ Consulter toutes les informations du projet
- ✅ Voir la liste complète des livrables
- ✅ Télécharger tous les fichiers uploadés
- ✅ Accéder à l'historique des uploads
- ✅ Consulter les analyses IA des documents
- ❌ **NE PEUT PAS** créer ou modifier des livrables
- ❌ **NE PEUT PAS** inviter d'autres collaborateurs
- ❌ **NE PEUT PAS** modifier les informations du projet

**Cas d'usage typique** : Consultation et suivi d'un projet sans pouvoir le modifier (audit, supervision, reporting)

---

### 2. ✏️ Accès complet (Full Access) - Admin Collaborateur

L'admin invité devient **participant au projet** et obtient **exactement les mêmes droits que l'admin principal** :

#### Permissions complètes :
- ✅ Toutes les permissions de lecture seule
- ✅ **Créer de nouveaux livrables**
- ✅ **Modifier les livrables existants** (nom, format, date limite, responsable)
- ✅ **Supprimer des livrables**
- ✅ **Assigner des livrables aux clients**
- ✅ **Modifier les informations du projet** (nom, description, dates, secteur, budget)
- ✅ **Inviter d'autres administrateurs** au projet (en lecture seule ou accès complet)
- ✅ **Gérer les collaborateurs** (envoyer, annuler des invitations)
- ✅ **Upload et téléchargement de fichiers**
- ✅ **Accès complet à toutes les fonctionnalités** du projet

⚠️ **Restrictions** :
- ❌ Ne peut **PAS supprimer le projet** (seul le Super Admin peut supprimer)
- ❌ Ne peut **PAS retirer l'admin principal** des participants

**Cas d'usage typique** : Collaboration active sur un projet, co-gestion, délégation de responsabilités

---

## 🚀 Comment inviter un admin

### Méthode 1 : Depuis la page Collaborateurs du projet

1. Accédez au projet concerné
2. Cliquez sur l'onglet **"Collaborateurs"**
3. Cliquez sur **"Inviter un admin"**
4. Sélectionnez l'administrateur dans la liste
5. Choisissez le **niveau d'accès** :
   - **Lecture seule** : Simple consultation
   - **Accès complet** : Admin collaborateur avec tous les droits
6. Cliquez sur **"Envoyer l'invitation"**

### Méthode 2 : Depuis la page Invitations

1. Allez dans **Settings → Invitations**
2. Cliquez sur **"Inviter un admin"**
3. Sélectionnez le **projet** et l'**administrateur**
4. Choisissez le **niveau d'accès**
5. Cliquez sur **"Envoyer l'invitation"**

---

## 📬 Processus d'invitation

### 1. Envoi de l'invitation
- L'admin émetteur envoie une invitation avec le niveau d'accès choisi
- L'admin invité reçoit :
  - ✉️ Une notification dans l'application
  - 📧 Un email de notification (si activé)
- L'invitation expire après **7 jours**

### 2. Réponse à l'invitation
L'admin invité peut :
- ✅ **Accepter** : Il obtient immédiatement l'accès au projet
- ❌ **Refuser** : L'invitation est définitivement rejetée
- ⏳ **Ignorer** : L'invitation reste en attente jusqu'à expiration

### 3. Si l'accès est "complet"
- L'admin invité est **automatiquement ajouté aux participants** du projet
- Il apparaît dans la section **"Admins participants"** avec badge **"Participant"**
- Il bénéficie de **tous les droits** sur le projet

### 4. Si l'accès est "lecture seule"
- L'admin invité apparaît dans la section **"Collaborateurs invités"**
- Son accès reste limité à la consultation

---

## 👥 Gestion des collaborateurs

### Visualisation des collaborateurs

Dans l'onglet **"Collaborateurs"** d'un projet, vous trouvez :

#### 🛡️ Admins participants
- Admins avec **accès complet permanent**
- Badge bleu **"Participant"**
- Liste tous les admins qui ont un accès total au projet

#### 👤 Collaborateurs invités
- Admins ayant accepté une invitation (lecture seule ou accès complet)
- Badge indiquant le niveau d'accès :
  - 👁️ **"Lecture seule"** (badge gris)
  - ✏️ **"Accès complet"** (badge bleu)

#### ✉️ Invitations en attente
- Invitations envoyées non encore répondues
- Badge orange **"En attente"**
- Possibilité d'**annuler** l'invitation

### Annulation d'invitation

Seul l'**émetteur** d'une invitation peut l'annuler :
1. Allez dans l'onglet **"Collaborateurs"**
2. Dans **"Invitations en attente"**, cliquez sur l'icône **Poubelle** 🗑️
3. Confirmez l'annulation

---

## 🔐 Permissions et sécurité

### Qui peut inviter ?
- ✅ **Super Admins** : Peuvent inviter sur tous les projets
- ✅ **Admins participants** : Peuvent inviter sur leurs projets
- ❌ **Admins en lecture seule** : Ne peuvent PAS inviter

### Qui peut être invité ?
- ✅ Tout **admin** qui n'est pas déjà participant au projet
- ❌ On ne peut pas inviter un admin déjà participant
- ❌ On ne peut pas inviter un client (les clients sont assignés aux livrables)

### Vérification des accès
Le système vérifie automatiquement :
- Si l'utilisateur est **participant** → Accès complet permanent
- Si l'utilisateur a une **invitation acceptée** → Accès selon le niveau défini
- Sinon → Aucun accès au projet

---

## 💡 Bonnes pratiques

### Choix du niveau d'accès

**Utilisez "Lecture seule" quand :**
- 👀 Vous voulez donner une visibilité sans risque de modification
- 📊 Pour le reporting et la supervision
- 🔍 Pour des audits ou contrôles qualité
- 📈 Pour partager l'avancement avec d'autres départements

**Utilisez "Accès complet" quand :**
- 🤝 Vous travaillez en **co-gestion** sur le projet
- 🔄 Vous voulez **déléguer** la gestion du projet
- 👥 Vous avez besoin de **plusieurs responsables** actifs
- 🚀 Vous collaborez activement avec un autre admin

### Gestion des invitations

1. **Limitez les accès complets** : Donnez l'accès complet uniquement aux admins de confiance
2. **Vérifiez régulièrement** : Consultez la liste des collaborateurs périodiquement
3. **Annulez les invitations inutiles** : Nettoyez les invitations en attente trop anciennes
4. **Communiquez** : Prévenez l'admin invité par email/message en plus de l'invitation

---

## 📊 Statistiques et suivi

### Dans la page Invitations (Settings → Invitations)

Onglet **"Invitations reçues"** :
- Liste de toutes vos invitations
- Filtrage par statut (En attente, Acceptée, Refusée, Expirée)
- Actions rapides (Accepter / Refuser)

Onglet **"Invitations envoyées"** :
- Suivi de toutes vos invitations émises
- Statut de chaque invitation
- Possibilité d'annulation pour celles en attente

---

## 🆘 Dépannage

### L'invitation n'apparaît pas
- ✅ Vérifiez que vous êtes bien connecté avec le bon compte
- ✅ Rechargez la page (F5)
- ✅ Vérifiez dans Settings → Invitations → Invitations reçues

### Impossible d'inviter un admin
- ❌ L'admin est peut-être déjà participant
- ❌ Vous n'avez peut-être pas les droits (lecture seule uniquement)
- ✅ Vérifiez dans Collaborateurs → Admins participants

### L'invitation a expiré
- ⏰ Les invitations expirent après 7 jours
- 🔄 Renvoyez une nouvelle invitation à l'admin concerné

### Différence entre participant et collaborateur
- **Participant** = Admin ajouté directement au projet (accès complet permanent)
- **Collaborateur invité** = Admin ayant accepté une invitation (accès selon niveau défini)
- **Admin avec accès complet** devient automatiquement participant

---

## 🔄 Workflow typique

### Scénario : Collaboration sur un projet budgétaire

1. **Admin A** crée le projet "Budget 2026"
2. **Admin A** veut la collaboration de **Admin B**
3. **Admin A** invite **Admin B** avec **Accès complet**
4. **Admin B** reçoit la notification
5. **Admin B** accepte l'invitation
6. **Admin B** devient **participant** au projet
7. **Admin B** peut maintenant créer/modifier des livrables
8. **Admin B** peut aussi inviter **Admin C** si nécessaire
9. Tous les admins participants gèrent le projet ensemble

---

## 📧 Notifications

Lors de chaque action, des notifications sont envoyées :

- **Invitation envoyée** → Admin invité reçoit email + notif in-app
- **Invitation acceptée** → Admin émetteur reçoit une notification
- **Invitation refusée** → Admin émetteur reçoit une notification
- **Invitation annulée** → Admin invité reçoit une notification

---

## 🎯 Résumé rapide

| Caractéristique | Lecture seule | Accès complet |
|----------------|--------------|---------------|
| **Consulter le projet** | ✅ | ✅ |
| **Télécharger fichiers** | ✅ | ✅ |
| **Créer livrables** | ❌ | ✅ |
| **Modifier livrables** | ❌ | ✅ |
| **Modifier projet** | ❌ | ✅ |
| **Inviter d'autres admins** | ❌ | ✅ |
| **Statut** | Collaborateur invité | **Participant** |
| **Badge** | 👁️ Lecture seule | 🛡️ Participant |

---

## 🔗 Liens utiles

- [Documentation complète](/README.md)
- [Gestion des projets](/FEATURES.md)
- [Permissions et rôles](/ISOLATION_DES_DONNEES.md)
- [Notifications](/SERVICES_DOCUMENTATION.md)

---

**Questions ou problèmes ?**  
Contactez votre Super Admin ou consultez la documentation technique.

---

*Dernière mise à jour : Janvier 2026*
