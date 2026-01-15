# Configuration Supabase pour LuxDev

Ce guide vous aidera à configurer votre projet Supabase pour la plateforme LuxDev.

## 📋 Prérequis

- Un compte Supabase (gratuit sur [supabase.com](https://supabase.com))
- Un compte OpenAI pour l'API ChatGPT (optionnel mais recommandé)
- Un compte Resend pour l'envoi d'emails (optionnel mais recommandé)

## 🚀 Étapes de Configuration

### 1. Créer un Projet Supabase

1. Connectez-vous à [supabase.com](https://supabase.com)
2. Cliquez sur "New Project"
3. Choisissez un nom pour votre projet (ex: `luxdev-platform`)
4. Définissez un mot de passe pour la base de données
5. Sélectionnez une région proche de vos utilisateurs
6. Cliquez sur "Create new project"

### 2. Obtenir les Clés API

Une fois le projet créé :

1. Allez dans **Settings** > **API**
2. Copiez votre **Project URL** (ex: `https://abcdefgh.supabase.co`)
3. Copiez votre **anon/public** key

### 3. Configurer les Variables d'Environnement

Créez un fichier `.env` à la racine du projet :

```bash
cp .env.example .env
```

Modifiez le fichier `.env` avec vos valeurs :

```env
VITE_SUPABASE_URL=https://votre-projet.supabase.co
VITE_SUPABASE_ANON_KEY=votre-cle-anon-ici
```

### 4. Initialiser le Schéma de la Base de Données

1. Dans Supabase, allez dans **SQL Editor**
2. Cliquez sur "New query"
3. Copiez tout le contenu du fichier `supabase/schema.sql`
4. Collez-le dans l'éditeur SQL
5. Cliquez sur "Run" pour exécuter le script

Cela va créer :
- ✅ Les tables `users`, `projects`, `project_admins`, `deliverables`
- ✅ Les index pour optimiser les performances
- ✅ Les triggers pour mettre à jour automatiquement `updated_at`
- ✅ Les politiques RLS (Row Level Security)
- ✅ Des données de test pour démarrer
- ✅ Des fonctions utiles (`get_project_stats`, `get_upcoming_deadlines`)

### 5. Déployer l'Edge Function

#### A. Installer Supabase CLI

```bash
# macOS
brew install supabase/tap/supabase

# Windows (avec Scoop)
scoop bucket add supabase https://github.com/supabase/scoop-bucket.git
scoop install supabase

# Linux
brew install supabase/tap/supabase
```

#### B. Se connecter à votre projet

```bash
# Initialiser Supabase dans le projet
supabase init

# Se connecter
supabase login

# Lier votre projet
supabase link --project-ref votre-ref-projet
```

Trouvez votre `project-ref` dans l'URL de votre dashboard Supabase.

#### C. Déployer la fonction

```bash
# Déployer l'Edge Function
supabase functions deploy make-server-0c4d9d15
```

### 6. Configurer les Secrets de l'Edge Function

Pour que le chatbot IA et l'envoi d'emails fonctionnent :

```bash
# Configurer la clé OpenAI (pour le chatbot IA)
supabase secrets set OPENAI_API_KEY=sk-votre-cle-openai

# Configurer la clé Resend (pour les emails)
supabase secrets set RESEND_API_KEY=re_votre-cle-resend
```

#### Obtenir une clé OpenAI :

1. Créez un compte sur [platform.openai.com](https://platform.openai.com)
2. Allez dans **API Keys**
3. Cliquez sur "Create new secret key"
4. Copiez et sauvegardez la clé (format: `sk-...`)

#### Obtenir une clé Resend :

1. Créez un compte sur [resend.com](https://resend.com)
2. Allez dans **API Keys**
3. Cliquez sur "Create API Key"
4. Copiez la clé (format: `re_...`)

### 7. Tester la Configuration

#### A. Vérifier la base de données

Dans Supabase, allez dans **Table Editor** et vérifiez que vous avez :
- 5 utilisateurs de test
- 3 projets de test
- 5 livrables de test

#### B. Tester l'Edge Function

```bash
# Test de santé
curl https://votre-projet.supabase.co/functions/v1/make-server-0c4d9d15/health

# Devrait retourner: {"status":"ok"}
```

#### C. Tester l'application

```bash
# Démarrer l'application
npm install
npm run dev
```

Connectez-vous avec un des comptes de test :
- **Super Admin** : `superadmin@luxdev.lu` / `password123`
- **Admin** : `admin@luxdev.lu` / `password123`
- **Client** : `client@acme-corp.com` / `password123`

## 📊 Données de Test Incluses

Le schéma SQL crée automatiquement :

### Utilisateurs
- Marie Dubois (Super Admin)
- Sophie Martin (Admin)
- Jean Dupont (Client)
- Pierre Leroux (Admin)
- Anne Bernard (Client)

### Projets
- Refonte Site Web
- Application Mobile
- Migration Cloud (complété)

### Livrables
- Maquettes Desktop (livré à temps)
- Charte Graphique (livré en retard)
- Contenus Textuels (en attente)
- Assets Logo (en attente)
- Documentation API (en attente)

## 🔒 Sécurité (RLS)

Le schéma active Row Level Security (RLS) pour :
- **Super Admins** : Accès total à toutes les données
- **Admins** : Accès uniquement aux projets assignés
- **Clients** : Accès uniquement à leurs propres projets

## 📧 Configuration des Emails

### Templates d'emails automatiques

L'Edge Function envoie automatiquement des emails pour :

1. **Nouveau livrable créé** → envoyé au client
2. **Fichier uploadé à temps** → confirmation au client
3. **Fichier uploadé en retard** → alerte au client et aux admins
4. **Rappel 3 jours avant échéance** → à implémenter avec un cron job

### Configuration du domaine email (Resend)

Pour utiliser votre propre domaine (ex: `noreply@votredomaine.com`) :

1. Dans Resend, allez dans **Domains**
2. Cliquez sur "Add Domain"
3. Suivez les instructions pour configurer les DNS
4. Une fois vérifié, modifiez le `from` dans `supabase/functions/server/index.tsx` :
   ```typescript
   from: "LuxDev <noreply@votredomaine.com>",
   ```

## 🤖 Configuration du Chatbot IA

Le chatbot utilise GPT-3.5-turbo par défaut. Pour utiliser un autre modèle :

Modifiez dans `supabase/functions/server/index.tsx` :
```typescript
model: "gpt-4", // ou gpt-4-turbo
```

### Mode Fallback

Si `OPENAI_API_KEY` n'est pas configuré, le chatbot utilise un système de réponses basées sur des règles (fallback).

## 🛠️ Commandes Utiles

```bash
# Voir les logs de l'Edge Function
supabase functions logs make-server-0c4d9d15

# Lister les secrets configurés
supabase secrets list

# Supprimer un secret
supabase secrets unset NOM_SECRET

# Redéployer après modification
supabase functions deploy make-server-0c4d9d15
```

## 📝 Fonctions SQL Utiles

### Obtenir les statistiques d'un projet

```sql
SELECT get_project_stats('id-du-projet');
```

Retourne :
```json
{
  "total_deliverables": 5,
  "pending": 3,
  "on_time": 1,
  "late": 1,
  "completion_rate": 40.00
}
```

### Obtenir les échéances à venir

```sql
SELECT * FROM get_upcoming_deadlines(7); -- prochains 7 jours
```

## 🐛 Dépannage

### L'Edge Function ne répond pas

1. Vérifiez les logs : `supabase functions logs make-server-0c4d9d15`
2. Vérifiez que la fonction est déployée : Dashboard Supabase > Functions
3. Testez l'endpoint `/health`

### Les emails ne sont pas envoyés

1. Vérifiez que `RESEND_API_KEY` est configuré : `supabase secrets list`
2. Regardez les logs de l'Edge Function
3. Vérifiez votre quota Resend (100 emails/jour en gratuit)

### Le chatbot ne fonctionne pas

1. Si `OPENAI_API_KEY` n'est pas configuré, le mode fallback s'active
2. Vérifiez les logs pour voir les erreurs
3. Vérifiez votre quota OpenAI

### Erreur CORS

Si vous avez des erreurs CORS :
1. Vérifiez l'URL dans `.env`
2. Redéployez l'Edge Function
3. Vérifiez que l'anon key est correcte

## 📚 Ressources

- [Documentation Supabase](https://supabase.com/docs)
- [Edge Functions Guide](https://supabase.com/docs/guides/functions)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Documentation OpenAI](https://platform.openai.com/docs)
- [Documentation Resend](https://resend.com/docs)

## ✅ Checklist de Production

Avant de déployer en production :

- [ ] Changer tous les mots de passe de test
- [ ] Configurer un vrai système d'authentification (Supabase Auth)
- [ ] Activer RLS sur toutes les tables
- [ ] Configurer des sauvegardes automatiques
- [ ] Configurer un domaine personnalisé pour les emails
- [ ] Monitorer les quotas API (OpenAI, Resend)
- [ ] Tester tous les scénarios d'utilisation
- [ ] Configurer des alertes pour les erreurs
- [ ] Documenter les processus pour votre équipe
- [ ] Créer un plan de sauvegarde/restauration

## 🎉 Vous êtes prêt !

Votre plateforme LuxDev est maintenant configurée et prête à l'emploi !

Pour toute question ou problème, consultez la documentation Supabase ou créez une issue sur le repo du projet.
