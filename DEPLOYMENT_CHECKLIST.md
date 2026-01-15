# ✅ Checklist de Déploiement Production

Guide étape par étape pour déployer la plateforme LuxDev en production.

---

## 📋 Avant de Commencer

### Prérequis
- [ ] Node.js 18+ installé
- [ ] npm ou yarn installé
- [ ] Git configuré
- [ ] Compte Supabase créé
- [ ] (Optionnel) Compte Resend pour emails
- [ ] (Optionnel) Compte OpenAI pour IA
- [ ] (Optionnel) Compte Twilio pour SMS

---

## 🔧 Configuration Backend

### 1. Supabase - Base de Données

- [ ] Créer un projet Supabase sur [supabase.com](https://supabase.com)
- [ ] Noter le **Project URL** : `https://xxxxx.supabase.co`
- [ ] Noter l'**anon/public key** : `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
- [ ] Aller dans SQL Editor
- [ ] Copier le contenu de `/supabase/schema.sql`
- [ ] Coller dans SQL Editor
- [ ] Exécuter le script SQL
- [ ] Vérifier que les tables sont créées :
  - [ ] `users`
  - [ ] `projects`
  - [ ] `project_admins`
  - [ ] `deliverables`
- [ ] Vérifier que les données de test sont présentes (5 utilisateurs, 3 projets)

### 2. Supabase - Edge Function

- [ ] Installer Supabase CLI :
  ```bash
  npm install -g supabase
  ```
- [ ] Se connecter :
  ```bash
  supabase login
  ```
- [ ] Lier le projet :
  ```bash
  supabase link --project-ref xxxxx
  ```
  (Remplacer `xxxxx` par votre project ref depuis l'URL Supabase)
  
- [ ] Déployer la fonction :
  ```bash
  supabase functions deploy make-server-0c4d9d15
  ```
- [ ] Vérifier le déploiement dans Dashboard > Functions
- [ ] Tester l'endpoint de santé :
  ```bash
  curl https://xxxxx.supabase.co/functions/v1/make-server-0c4d9d15/health
  ```
  Doit retourner : `{"status":"ok"}`

### 3. Supabase - Secrets

- [ ] Configurer la clé OpenAI (optionnel) :
  ```bash
  supabase secrets set OPENAI_API_KEY=sk-xxxxx
  ```
- [ ] Configurer la clé Resend (optionnel) :
  ```bash
  supabase secrets set RESEND_API_KEY=re-xxxxx
  ```
- [ ] Vérifier les secrets :
  ```bash
  supabase secrets list
  ```

---

## 📧 Configuration Emails (Optionnel mais Recommandé)

### Resend

- [ ] Créer un compte sur [resend.com](https://resend.com)
- [ ] Créer une clé API
- [ ] Noter la clé : `re_xxxxx`
- [ ] (Optionnel) Configurer un domaine personnalisé :
  - [ ] Aller dans Domains
  - [ ] Ajouter votre domaine
  - [ ] Configurer les DNS (MX, TXT, CNAME)
  - [ ] Attendre la vérification
  - [ ] Modifier le `from` dans `/supabase/functions/server/index.tsx`
- [ ] Tester l'envoi d'un email de test

---

## 🤖 Configuration IA (Optionnel)

### OpenAI

- [ ] Créer un compte sur [platform.openai.com](https://platform.openai.com)
- [ ] Aller dans API Keys
- [ ] Créer une nouvelle clé secrète
- [ ] Noter la clé : `sk-xxxxx`
- [ ] Vérifier les quotas et crédits
- [ ] (Optionnel) Configurer un budget limite

### Alternative : Mode Fallback

Si vous n'utilisez pas OpenAI :
- [ ] Le chatbot fonctionnera en mode fallback (réponses basées sur règles)
- [ ] Aucune action requise
- [ ] Les fonctionnalités de base restent disponibles

---

## 📱 Configuration SMS (Optionnel)

### Twilio

- [ ] Créer un compte sur [twilio.com](https://twilio.com)
- [ ] Noter **Account SID** : `ACxxxxx`
- [ ] Noter **Auth Token** : `xxxxx`
- [ ] Acheter un numéro de téléphone
- [ ] Noter le numéro : `+33xxxxxxxxx`
- [ ] Décommenter le code SMS dans `/src/lib/otp-service.ts`
- [ ] Tester l'envoi d'un SMS

---

## 🎨 Configuration Frontend

### 1. Variables d'Environnement

- [ ] Copier `.env.example` vers `.env` :
  ```bash
  cp .env.example .env
  ```
- [ ] Éditer `.env` et remplir :
  ```env
  VITE_SUPABASE_URL=https://xxxxx.supabase.co
  VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
  VITE_RESEND_API_KEY=re_xxxxx           # Optionnel
  VITE_OPENAI_API_KEY=sk-xxxxx           # Optionnel
  VITE_TWILIO_ACCOUNT_SID=ACxxxxx        # Optionnel
  VITE_TWILIO_AUTH_TOKEN=xxxxx           # Optionnel
  VITE_TWILIO_PHONE_NUMBER=+33xxxxxxxxx  # Optionnel
  ```

### 2. Activer les Services Réels (Optionnel)

Si vous avez configuré Resend, OpenAI ou Twilio :

#### Email Service
- [ ] Ouvrir `/src/lib/email-service.ts`
- [ ] Décommenter les lignes 58-78 (bloc Resend)
- [ ] Sauvegarder

#### File Upload
- [ ] Ouvrir `/src/lib/file-validation.ts`
- [ ] Décommenter les lignes 240-255 (bloc Supabase Storage)
- [ ] Créer un bucket `deliverables` dans Supabase Storage
- [ ] Configurer le bucket en public
- [ ] Sauvegarder

#### SMS OTP
- [ ] Ouvrir `/src/lib/otp-service.ts`
- [ ] Décommenter les lignes 90-120 (bloc Twilio)
- [ ] Sauvegarder

### 3. Build et Test

- [ ] Installer les dépendances :
  ```bash
  npm install
  ```
- [ ] Build de production :
  ```bash
  npm run build
  ```
- [ ] Vérifier qu'il n'y a pas d'erreurs
- [ ] Preview du build :
  ```bash
  npm run preview
  ```
- [ ] Tester l'application localement

---

## 🧪 Tests Fonctionnels

### Tests Critiques

- [ ] **Login** : Se connecter avec les 3 rôles
  - [ ] Super Admin : `superadmin@luxdev.lu` / `password123`
  - [ ] Admin : `admin@luxdev.lu` / `password123`
  - [ ] Client : `client@acme-corp.com` / `password123`

- [ ] **Projets** :
  - [ ] Créer un projet
  - [ ] Modifier un projet
  - [ ] Supprimer un projet

- [ ] **Livrables** :
  - [ ] Créer un livrable
  - [ ] Uploader un fichier (format correct)
  - [ ] Tester upload avec format incorrect (doit être bloqué)
  - [ ] Vérifier le statut (à temps / en retard)

- [ ] **Notifications** :
  - [ ] Vérifier qu'elles apparaissent
  - [ ] Tester le marquage lu/non-lu
  - [ ] Tester "Tout marquer comme lu"
  - [ ] Vérifier le son de notification

- [ ] **Chatbot** :
  - [ ] Ouvrir le chatbot
  - [ ] Poser une question : "Analyser ma charge"
  - [ ] Vérifier la réponse contextuelle
  - [ ] Tester les suggestions rapides

- [ ] **Paramètres** :
  - [ ] Changer la langue → Vérifier application
  - [ ] Changer le thème → Vérifier dark mode
  - [ ] Changer les couleurs → Vérifier application
  - [ ] Désactiver les sons → Vérifier

### Tests Emails (Si Resend Configuré)

- [ ] Créer un utilisateur avec votre email réel
- [ ] Vérifier réception email de bienvenue
- [ ] Créer un livrable pour ce compte
- [ ] Vérifier réception email de nouveau livrable
- [ ] Uploader un fichier
- [ ] Vérifier réception email de confirmation

### Tests IA (Si OpenAI Configuré)

- [ ] Ouvrir le chatbot
- [ ] Poser des questions variées
- [ ] Vérifier les réponses intelligentes
- [ ] Vérifier l'analyse de charge détaillée

---

## 🚀 Déploiement

### Option 1 : Vercel (Recommandé)

- [ ] Créer un compte sur [vercel.com](https://vercel.com)
- [ ] Importer le projet depuis Git
- [ ] Configurer les variables d'environnement :
  - [ ] `VITE_SUPABASE_URL`
  - [ ] `VITE_SUPABASE_ANON_KEY`
  - [ ] (Optionnel) Autres variables
- [ ] Déployer
- [ ] Tester l'URL de production
- [ ] Configurer un domaine personnalisé (optionnel)

### Option 2 : Netlify

- [ ] Créer un compte sur [netlify.com](https://netlify.com)
- [ ] Importer le projet depuis Git
- [ ] Build command : `npm run build`
- [ ] Publish directory : `dist`
- [ ] Configurer les variables d'environnement
- [ ] Déployer
- [ ] Tester l'URL de production

### Option 3 : Autre Hébergeur

Tout hébergeur supportant les applications statiques React/Vite fonctionne :
- [ ] Build : `npm run build`
- [ ] Uploader le dossier `dist/`
- [ ] Configurer les variables d'environnement

---

## 🔒 Sécurité Production

### Changements Obligatoires

- [ ] **Supprimer les comptes de test** ou changer leurs mots de passe
- [ ] Dans Supabase SQL Editor :
  ```sql
  -- Changer les mots de passe
  UPDATE users SET password = 'nouveau_mot_de_passe_hashe' WHERE email = 'superadmin@luxdev.lu';
  UPDATE users SET password = 'nouveau_mot_de_passe_hashe' WHERE email = 'admin@luxdev.lu';
  UPDATE users SET password = 'nouveau_mot_de_passe_hashe' WHERE email = 'client@acme-corp.com';
  
  -- Ou supprimer les comptes de test
  DELETE FROM users WHERE email IN ('superadmin@luxdev.lu', 'admin@luxdev.lu', 'client@acme-corp.com');
  ```

### Row Level Security (RLS)

- [ ] Vérifier que RLS est activé sur toutes les tables
- [ ] Dans Supabase, aller dans Authentication > Policies
- [ ] Vérifier les politiques de sécurité
- [ ] Tester l'accès avec différents rôles

### Secrets

- [ ] Vérifier que `.env` n'est PAS commité dans Git
- [ ] Ajouter `.env` dans `.gitignore`
- [ ] Vérifier que les clés API ne sont pas exposées dans le code
- [ ] Utiliser uniquement `import.meta.env.VITE_*` côté client
- [ ] Secrets sensibles uniquement dans Supabase Secrets

---

## 📊 Monitoring et Maintenance

### Supabase

- [ ] Activer les sauvegardes automatiques
- [ ] Configurer des alertes pour :
  - [ ] Utilisation de la base de données
  - [ ] Nombre de requêtes
  - [ ] Erreurs Edge Function

### Quotas API

- [ ] **Resend** : Vérifier quota (100 emails/jour gratuit)
- [ ] **OpenAI** : Vérifier crédits et utilisation
- [ ] **Twilio** : Vérifier crédits SMS

### Logs

- [ ] Vérifier régulièrement les logs :
  ```bash
  supabase functions logs make-server-0c4d9d15
  ```
- [ ] Configurer des alertes pour erreurs critiques

---

## 📝 Documentation Finale

### Pour les Utilisateurs

- [ ] Créer un guide utilisateur (PDF ou page web)
- [ ] Documenter les workflows principaux
- [ ] Créer des tutoriels vidéo (optionnel)

### Pour les Développeurs

- [ ] Vérifier que tous les README sont à jour
- [ ] Documenter les variables d'environnement
- [ ] Documenter l'architecture
- [ ] Créer un guide de contribution (optionnel)

---

## ✅ Checklist Finale

### Avant de Lancer

- [ ] Tous les tests passent
- [ ] Build production sans erreurs
- [ ] Variables d'environnement configurées
- [ ] Supabase configuré et testé
- [ ] Emails testés (si configuré)
- [ ] IA testée (si configuré)
- [ ] Sécurité vérifiée
- [ ] Mots de passe de test changés
- [ ] Documentation à jour

### Post-Lancement

- [ ] Monitorer les logs pendant 24h
- [ ] Vérifier les métriques d'utilisation
- [ ] Collecter les retours utilisateurs
- [ ] Planifier les prochaines améliorations

---

## 🎉 Félicitations !

Si toutes les cases sont cochées, votre application LuxDev est prête pour la production ! 🚀

---

## 📞 Support Post-Déploiement

### En cas de problème

1. **Vérifier les logs** :
   ```bash
   # Frontend (navigateur)
   Console → Onglet Console
   
   # Backend (Supabase)
   supabase functions logs make-server-0c4d9d15
   ```

2. **Consulter la documentation** :
   - `/SERVICES_DOCUMENTATION.md`
   - `/SETUP_SUPABASE.md`
   - `/QUICKSTART.md`

3. **Dépannage commun** :
   - CORS errors → Vérifier SUPABASE_URL
   - Emails non envoyés → Vérifier RESEND_API_KEY
   - Chatbot non fonctionnel → Vérifier OPENAI_API_KEY (ou accepter le mode fallback)

---

**Dernière révision** : Janvier 2026  
**Version du checklist** : 1.0.0
