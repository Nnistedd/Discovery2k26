# 🚀 Quickstart - LuxDev Platform

Guide de démarrage rapide pour lancer l'application LuxDev en mode développement ou production.

---

## ⚡ Démarrage Ultra-Rapide (2 minutes)

### 1. Installation

```bash
# Cloner le projet (ou télécharger)
cd luxdev-platform

# Installer les dépendances
npm install
```

### 2. Lancer en Mode Développement

```bash
# Démarrer l'application
npm run dev
```

✅ **C'est tout !** L'application fonctionne immédiatement avec localStorage.

🌐 Ouvrir: `http://localhost:5173`

### 3. Se Connecter

Utilisez l'un des comptes de démonstration :

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| **Super Admin** | `superadmin@luxdev.lu` | `password123` |
| **Admin** | `admin@luxdev.lu` | `password123` |
| **Client** | `client@acme-corp.com` | `password123` |

---

## 🎯 Fonctionnalités Disponibles Immédiatement

### Sans Configuration

✅ **Gestion de projets** - CRUD complet  
✅ **Gestion de livrables** - Assignation, deadlines, statuts  
✅ **Notifications** - Avec sons discrets  
✅ **Paramètres** - Langue (FR/EN/DE/ES), thème (clair/sombre), couleurs  
✅ **Chatbot IA** - Avec réponses contextuelles (mode fallback)  
✅ **Analyse de charge** - Score et recommandations  
✅ **Validation de fichiers** - Vérification stricte des formats  
✅ **Corbeille** - Récupération des éléments supprimés  
✅ **Mes uploads** - Liste complète des fichiers uploadés  

### Avec Configuration (Optionnel)

⭐ **Emails réels** - Nécessite clé Resend  
⭐ **IA GPT** - Nécessite clé OpenAI  
⭐ **SMS OTP** - Nécessite compte Twilio  

---

## 🔧 Configuration Production (Optionnel)

### Étape 1: Créer le fichier `.env`

```bash
# Copier le template
cat > .env << EOF
# Supabase (pour stockage cloud)
VITE_SUPABASE_URL=https://votre-projet.supabase.co
VITE_SUPABASE_ANON_KEY=votre_cle_anon

# Resend (pour emails réels)
VITE_RESEND_API_KEY=re_votre_cle_resend

# OpenAI (pour IA avancée)
VITE_OPENAI_API_KEY=sk_votre_cle_openai
EOF
```

### Étape 2: Obtenir les Clés API

#### Supabase (Stockage et Backend)

1. Aller sur [supabase.com](https://supabase.com)
2. Créer un nouveau projet
3. Copier **Project URL** et **anon/public key**
4. Exécuter le SQL dans `/supabase/schema.sql`

#### Resend (Emails)

1. Aller sur [resend.com](https://resend.com)
2. Créer un compte (100 emails/jour gratuit)
3. Créer une clé API
4. Copier la clé `re_...`

#### OpenAI (IA)

1. Aller sur [platform.openai.com](https://platform.openai.com)
2. Créer une clé API
3. Copier la clé `sk-...`

### Étape 3: Déployer l'Edge Function (Supabase)

```bash
# Installer Supabase CLI
npm install -g supabase

# Se connecter
supabase login

# Lier votre projet
supabase link --project-ref votre-ref-projet

# Déployer la fonction
supabase functions deploy make-server-0c4d9d15

# Configurer les secrets
supabase secrets set OPENAI_API_KEY=sk-xxx
supabase secrets set RESEND_API_KEY=re-xxx
```

### Étape 4: Activer les Services Réels

Dans chaque fichier de service, décommenter le code d'intégration API :

**`/src/lib/email-service.ts`**
```typescript
// Décommenter les lignes 58-78
const response = await fetch('https://api.resend.com/emails', {
  // ...
});
```

**`/src/lib/file-validation.ts`**
```typescript
// Décommenter les lignes 240-255
const { data, error } = await supabase.storage
  .from('deliverables')
  .upload(path, file);
```

---

## 📋 Commandes Utiles

### Développement

```bash
# Lancer le serveur de dev
npm run dev

# Build pour production
npm run build

# Preview du build
npm run preview
```

### Supabase (si configuré)

```bash
# Voir les logs de l'Edge Function
supabase functions logs make-server-0c4d9d15

# Lister les secrets
supabase secrets list

# Redéployer la fonction
supabase functions deploy make-server-0c4d9d15
```

### Debug

```bash
# Activer les logs détaillés
localStorage.setItem('debug', 'true');

# Forcer une synchronisation
import { syncService } from '@/lib/sync-service';
syncService.forceSync();

# Vérifier les paramètres
localStorage.getItem('luxdev_settings');
```

---

## 🧪 Tester les Fonctionnalités

### 1. Tester la Génération de Mot de Passe

```javascript
// Dans la console navigateur
import { generateSecurePassword } from '@/lib/email-service';
console.log(generateSecurePassword());
// Exemple: "Azure-Delta-Falcon-847!"
```

### 2. Tester la Validation de Fichiers

```javascript
// Créer un fichier de test
const file = new File(['test'], 'document.pdf', { type: 'application/pdf' });

import { validateFile } from '@/lib/file-validation';
const result = validateFile(file, 'PDF');
console.log(result);
```

### 3. Tester l'Analyse de Charge

```javascript
import { analyzeWorkload } from '@/lib/ai-service';
const analysis = await analyzeWorkload();
console.log(`Score: ${analysis.workloadScore}/100`);
console.log(analysis.recommendation);
```

### 4. Tester les Notifications Sonores

```javascript
import { playNotificationSound } from '@/lib/notification-sound';
playNotificationSound(); // Joue le son
```

### 5. Tester le Chatbot

1. Cliquer sur l'icône de chat (en bas à droite)
2. Poser une question : "Analyser ma charge"
3. Observer la réponse contextuelle

---

## 🎨 Personnalisation Rapide

### Changer la Langue

Dans l'interface : **Paramètres** → **Langue** → Choisir

Ou en code :
```javascript
import { useSettings } from '@/app/contexts/SettingsContext';
const { updateSettings } = useSettings();
updateSettings({ language: 'en' });
```

### Activer le Dark Mode

Dans l'interface : **Paramètres** → **Thème** → **Sombre**

Ou en code :
```javascript
updateSettings({ theme: 'dark' });
```

### Changer les Couleurs

Dans l'interface : **Paramètres** → **Couleur du thème** → Choisir

Couleurs disponibles : Bleu, Vert, Violet, Rouge

---

## 📊 Structure du Projet

```
luxdev-platform/
├── src/
│   ├── app/
│   │   ├── components/        # Composants React
│   │   └── contexts/          # Contextes globaux
│   ├── lib/
│   │   ├── email-service.ts   # 📧 Service d'emails
│   │   ├── otp-service.ts     # 🔐 OTP et sécurité
│   │   ├── ai-service.ts      # 🤖 IA et analyse
│   │   ├── file-validation.ts # 📁 Validation fichiers
│   │   ├── sync-service.ts    # 🔄 Synchronisation
│   │   └── notification-sound.ts # 🔔 Sons
│   └── styles/               # CSS Tailwind
├── supabase/
│   ├── schema.sql            # Schéma de base de données
│   └── functions/            # Edge Functions
├── QUICKSTART.md             # 🚀 Ce fichier
├── SERVICES_DOCUMENTATION.md # 📚 Doc complète
└── IMPLEMENTATION_SUMMARY.md # 📋 Résumé
```

---

## 🐛 Problèmes Courants

### L'application ne démarre pas

```bash
# Supprimer node_modules et réinstaller
rm -rf node_modules package-lock.json
npm install
```

### Les emails ne sont pas envoyés

✅ **C'est normal !** En mode dev, les emails sont loggés dans la console.

Pour activer l'envoi réel :
1. Configurer `VITE_RESEND_API_KEY` dans `.env`
2. Décommenter le code dans `email-service.ts`

### Le chatbot ne répond pas intelligemment

✅ **C'est normal !** Sans `OPENAI_API_KEY`, le chatbot utilise le mode fallback avec des réponses basées sur des règles.

Pour activer l'IA avancée :
1. Configurer `VITE_OPENAI_API_KEY` dans `.env`
2. Les réponses deviendront contextuelles

### Les fichiers ne s'uploadent pas

✅ **C'est normal !** En mode dev, les uploads sont simulés.

Pour activer l'upload réel :
1. Configurer Supabase
2. Créer un bucket `deliverables`
3. Décommenter le code dans `file-validation.ts`

---

## 📖 Documentation Complète

Pour aller plus loin :

- **[SERVICES_DOCUMENTATION.md](./SERVICES_DOCUMENTATION.md)** - Guide complet de tous les services
- **[IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md)** - Résumé des implémentations
- **[SETUP_SUPABASE.md](./SETUP_SUPABASE.md)** - Configuration Supabase complète

---

## 💡 Astuces

### Mode Debug

```javascript
// Activer les logs détaillés
localStorage.setItem('debug', 'true');

// Désactiver
localStorage.removeItem('debug');
```

### Réinitialiser les Données

```javascript
// Vider toutes les données locales
localStorage.clear();

// Puis recharger la page
window.location.reload();
```

### Tester les Notifications

```javascript
import { createNotification } from '@/lib/local-db';

await createNotification({
  userId: 'user-1',
  type: 'upload',
  title: 'Test',
  message: 'Ceci est un test',
  priority: 'high'
});
```

### Voir toutes les Données

```javascript
// Projets
import { getProjects } from '@/lib/local-db';
console.log(await getProjects());

// Livrables
import { getAllDeliverables } from '@/lib/local-db';
console.log(await getAllDeliverables());

// Notifications
import { getNotifications } from '@/lib/local-db';
console.log(await getNotifications());
```

---

## ✅ Checklist Premier Lancement

- [ ] `npm install` exécuté
- [ ] `npm run dev` lancé
- [ ] Application ouverte dans le navigateur
- [ ] Connexion réussie avec un compte de démo
- [ ] Exploration du dashboard
- [ ] Test du chatbot
- [ ] Changement de langue/thème testé
- [ ] (Optionnel) Configuration Supabase
- [ ] (Optionnel) Configuration Resend
- [ ] (Optionnel) Configuration OpenAI

---

## 🎉 Prêt à Développer !

Vous êtes maintenant prêt à :

✅ Développer de nouvelles fonctionnalités  
✅ Personnaliser l'interface  
✅ Intégrer avec votre backend  
✅ Tester tous les services  
✅ Déployer en production  

**Bon développement ! 🚀**

---

**Support:** Consultez la documentation complète dans `/SERVICES_DOCUMENTATION.md`
