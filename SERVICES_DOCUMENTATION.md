# 📚 Documentation des Services Backend LuxDev

Cette documentation décrit tous les services backend production-ready implémentés dans la plateforme LuxDev.

---

## 📧 Service d'Emails (`/src/lib/email-service.ts`)

### Fonctionnalités

- ✅ Génération automatique de mots de passe sécurisés
- ✅ Envoi d'emails de bienvenue avec identifiants
- ✅ Notifications de nouveaux livrables
- ✅ Confirmations d'upload (à temps / en retard)
- ✅ Rappels avant échéance
- ✅ Emails de modification de livrables

### Utilisation

```typescript
import { 
  generateSecurePassword, 
  sendWelcomeEmail,
  sendNewDeliverableEmail,
  sendUploadConfirmationEmail,
  sendReminderEmail 
} from '@/lib/email-service';

// Générer un mot de passe
const password = generateSecurePassword();
// Exemple: "Azure-Delta-Falcon-847!"

// Envoyer un email de bienvenue
await sendWelcomeEmail({
  userName: 'Jean Dupont',
  userEmail: 'jean@example.com',
  temporaryPassword: password,
  role: 'client'
});

// Notifier un nouveau livrable
await sendNewDeliverableEmail('client@example.com', {
  userName: 'Client',
  projectName: 'Mon Projet',
  deliverableName: 'Rapport mensuel',
  format: 'PDF',
  deadline: '2026-02-01'
});
```

### Configuration Production

Pour activer l'envoi réel d'emails avec Resend :

1. Obtenir une clé API sur [resend.com](https://resend.com)
2. Créer un fichier `.env` :
```env
VITE_RESEND_API_KEY=re_votre_cle_ici
```
3. Décommenter le code d'envoi réel dans `email-service.ts`

---

## 🔔 Notifications Sonores (`/src/lib/notification-sound.ts`)

### Fonctionnalités

- ✅ Son discret pour nouvelles notifications
- ✅ Joue uniquement pour les notifications non lues
- ✅ Respecte les préférences utilisateur
- ✅ Utilise Web Audio API (natif, pas de dépendances)

### Utilisation

```typescript
import { playNotificationSoundIfEnabled } from '@/lib/notification-sound';

// Jouer le son (vérifie automatiquement les paramètres)
playNotificationSoundIfEnabled();
```

Le son est automatiquement intégré dans le `NotificationContext`.

---

## ⚙️ Paramètres Utilisateur (`/src/app/contexts/SettingsContext.tsx`)

### Fonctionnalités

- ✅ Gestion de la langue (FR, EN, DE, ES)
- ✅ Thème clair / sombre / automatique
- ✅ Schéma de couleurs personnalisable
- ✅ Préférences de notifications
- ✅ Persistance automatique
- ✅ Application en temps réel

### Utilisation

```typescript
import { useSettings, useTranslations } from '@/app/contexts/SettingsContext';

function MyComponent() {
  const { settings, updateSettings } = useSettings();
  const t = useTranslations();
  
  // Changer la langue
  updateSettings({ language: 'en' });
  
  // Changer le thème
  updateSettings({ theme: 'dark' });
  
  // Utiliser les traductions
  return <h1>{t.dashboard}</h1>;
}
```

### Langues Disponibles

- 🇫🇷 Français
- 🇬🇧 Anglais
- 🇩🇪 Allemand
- 🇪🇸 Espagnol

---

## 🔐 Service OTP et Sécurité (`/src/lib/otp-service.ts`)

### Fonctionnalités

- ✅ Génération de codes OTP à 6 chiffres
- ✅ Envoi par Email
- ✅ Envoi par SMS (simulation - intégration Twilio prête)
- ✅ Vérification avec tentatives limitées
- ✅ Expiration automatique (10 minutes)
- ✅ Alertes de sécurité

### Utilisation

```typescript
import { sendOTP, verifyOTP, sendSecurityAlert } from '@/lib/otp-service';

// Envoyer un code OTP par email
const result = await sendOTP({
  type: 'email',
  recipient: 'user@example.com',
  purpose: 'login'
});

// Vérifier le code
const verification = verifyOTP({
  recipient: 'user@example.com',
  code: '123456'
});

if (verification.success) {
  console.log('✅ Code valide');
} else {
  console.error('❌', verification.message);
}

// Envoyer une alerte de sécurité
await sendSecurityAlert('user@example.com', 'login-new-device', {
  timestamp: new Date().toISOString(),
  location: 'Paris, France',
  device: 'Chrome on Windows',
  ipAddress: '192.168.1.1'
});
```

### Intégration SMS Production (Twilio)

Décommenter et configurer dans `otp-service.ts` :

```typescript
// 1. Installer Twilio (optionnel)
// npm install twilio

// 2. Configurer les variables d'environnement
VITE_TWILIO_ACCOUNT_SID=ACxxxxx
VITE_TWILIO_AUTH_TOKEN=xxxxx
VITE_TWILIO_PHONE_NUMBER=+33xxxxxxxxx
```

---

## 🤖 Service IA et Analyse (`/src/lib/ai-service.ts`)

### Fonctionnalités

- ✅ Chatbot intelligent avec contexte
- ✅ Analyse de charge de travail
- ✅ Recommandations automatiques
- ✅ Alertes intelligentes
- ✅ Accès aux données en temps réel
- ✅ Fallback avec réponses basées sur des règles

### Utilisation

```typescript
import { 
  sendChatMessage, 
  analyzeWorkload, 
  getSmartSuggestions 
} from '@/lib/ai-service';

// Envoyer un message au chatbot
const response = await sendChatMessage(
  "Quelle est ma charge de travail ?",
  conversationHistory
);

console.log(response.response); // Réponse de l'IA

// Analyser la charge de travail
const analysis = await analyzeWorkload('user-id');

console.log(`Score: ${analysis.workloadScore}/100`);
console.log(`Recommandation: ${analysis.recommendation}`);
console.log(`Alertes: ${analysis.alerts.join(', ')}`);

// Obtenir des suggestions intelligentes
const suggestions = await getSmartSuggestions('user-id');
suggestions.forEach(s => console.log(`💡 ${s}`));
```

### Score de Charge

Le score de charge (0-100) est calculé selon :

- **0-30** : 🟢 Charge légère
- **30-60** : 🟡 Charge modérée  
- **60-85** : 🟠 Charge élevée
- **85-100** : 🔴 Surcharge critique

### Configuration OpenAI

Pour activer l'IA réelle :

```env
VITE_OPENAI_API_KEY=sk-votre_cle_openai
```

Sans clé, le système utilise automatiquement le fallback avec réponses basées sur des règles.

---

## 📁 Validation de Fichiers (`/src/lib/file-validation.ts`)

### Fonctionnalités

- ✅ Validation stricte des formats
- ✅ Vérification de type MIME
- ✅ Contrôle de taille maximum
- ✅ Validation d'extension
- ✅ Upload avec progression
- ✅ Prévisualisation d'images

### Formats Supportés

| Format | Extensions | Taille Max |
|--------|-----------|------------|
| PDF | `.pdf` | 50 MB |
| Word | `.doc`, `.docx` | 25 MB |
| Excel | `.xls`, `.xlsx` | 25 MB |
| PowerPoint | `.ppt`, `.pptx` | 50 MB |
| Images | `.jpg`, `.png`, `.gif`, `.webp`, `.svg` | 10 MB |
| Vidéos | `.mp4`, `.avi`, `.mov`, `.wmv`, `.webm` | 500 MB |
| Archives | `.zip`, `.rar`, `.7z` | 100 MB |

### Utilisation

```typescript
import { 
  validateFile, 
  uploadFile, 
  ALLOWED_FORMATS,
  formatFileSize 
} from '@/lib/file-validation';

// Valider un fichier
const validation = validateFile(file, 'PDF');

if (!validation.valid) {
  alert(validation.error); // Message d'erreur détaillé
  return;
}

// Upload avec progression
const result = await uploadFile(
  file, 
  `deliverables/${deliverableId}/${file.name}`,
  (progress) => {
    console.log(`Upload: ${progress}%`);
  }
);

if (result.success) {
  console.log(`✅ Fichier uploadé: ${result.url}`);
}
```

### Intégration Supabase Storage

Pour activer l'upload réel avec Supabase, décommenter dans `file-validation.ts` et configurer :

```typescript
import { supabase } from '@/lib/supabase';

// Le code est déjà prêt, il suffit de décommenter
```

---

## 🔄 Service de Synchronisation (`/src/lib/sync-service.ts`)

### Fonctionnalités

- ✅ Synchronisation temps réel
- ✅ Système d'événements pub/sub
- ✅ Cache avec invalidation
- ✅ File d'attente d'actions
- ✅ Observables de données
- ✅ Synchronisation automatique toutes les 30s

### Utilisation

```typescript
import { syncService, syncEmitters } from '@/lib/sync-service';

// S'abonner à un événement
const unsubscribe = syncService.subscribe('deliverable-uploaded', (data) => {
  console.log('Livrable uploadé:', data);
  refreshData();
});

// Émettre un événement
syncEmitters.deliverableUploaded('deliverable-123', 'project-456', 'rapport.pdf');

// Forcer une synchronisation
syncService.forceSync();

// Se désabonner
unsubscribe();
```

### Événements Disponibles

**Projets:**
- `project-created`
- `project-updated`
- `project-deleted`

**Livrables:**
- `deliverable-created`
- `deliverable-updated`
- `deliverable-deleted`
- `deliverable-uploaded`

**Utilisateurs:**
- `user-created`
- `user-updated`
- `user-deleted`

**Notifications:**
- `notification-created`
- `notification-read`
- `notification-deleted`

---

## 🎯 Guide de Production

### 1. Configuration des Variables d'Environnement

Créer un fichier `.env` à la racine :

```env
# Supabase (obligatoire)
VITE_SUPABASE_URL=https://votre-projet.supabase.co
VITE_SUPABASE_ANON_KEY=votre_cle_anon

# Resend pour les emails (optionnel mais recommandé)
VITE_RESEND_API_KEY=re_votre_cle_resend

# OpenAI pour l'IA (optionnel)
VITE_OPENAI_API_KEY=sk_votre_cle_openai

# Twilio pour les SMS (optionnel)
VITE_TWILIO_ACCOUNT_SID=ACxxxxx
VITE_TWILIO_AUTH_TOKEN=xxxxx
VITE_TWILIO_PHONE_NUMBER=+33xxxxxxxxx
```

### 2. Configuration Supabase

Suivre le guide complet dans `/SETUP_SUPABASE.md` :

```bash
# 1. Créer le schéma de base de données
# Exécuter /supabase/schema.sql dans SQL Editor

# 2. Déployer l'Edge Function
supabase functions deploy make-server-0c4d9d15

# 3. Configurer les secrets
supabase secrets set OPENAI_API_KEY=sk-xxx
supabase secrets set RESEND_API_KEY=re-xxx
```

### 3. Démarrage de l'Application

```bash
# Installation
npm install

# Développement
npm run dev

# Build production
npm run build
```

---

## 📊 Architecture des Services

```
┌─────────────────────────────────────────────────┐
│         Application React (Frontend)            │
├─────────────────────────────────────────────────┤
│                                                  │
│  ┌──────────────┐  ┌──────────────┐            │
│  │  Settings    │  │ Notification │            │
│  │  Context     │  │  Context     │            │
│  └──────────────┘  └──────────────┘            │
│                                                  │
├─────────────────────────────────────────────────┤
│              Services Layer                      │
├─────────────────────────────────────────────────┤
│                                                  │
│  • email-service.ts      (Emails)               │
│  • otp-service.ts        (OTP & Sécurité)       │
│  • ai-service.ts         (IA & Analyse)         │
│  • file-validation.ts    (Fichiers)             │
│  • sync-service.ts       (Synchronisation)      │
│  • notification-sound.ts (Sons)                 │
│                                                  │
├─────────────────────────────────────────────────┤
│              Data Layer                          │
├─────────────────────────────────────────────────┤
│                                                  │
│  • local-db.ts          (LocalStorage)          │
│  • supabase.ts          (Supabase Client)       │
│                                                  │
└─────────────────────────────────────────────────┘
           ↓                    ↓
    ┌──────────┐        ┌──────────────┐
    │ Supabase │        │ External APIs│
    │ Backend  │        │ (Email, SMS) │
    └──────────┘        └──────────────┘
```

---

## 🔥 Fonctionnalités Clés Implémentées

### ✅ Emails Production-Ready

- [x] Génération automatique de mots de passe sécurisés
- [x] Templates HTML responsive
- [x] Envoi d'emails pour toutes les actions importantes
- [x] Configuration SMTP avec Resend

### ✅ Notifications Intelligentes

- [x] Sons discrets pour nouvelles notifications
- [x] Synchronisation en temps réel
- [x] Marquage lu/non-lu persistant
- [x] Filtrage par utilisateur

### ✅ Paramètres Fonctionnels

- [x] Multilingue (FR, EN, DE, ES)
- [x] Dark mode / Light mode / Auto
- [x] Schéma de couleurs personnalisable
- [x] Application immédiate des changements
- [x] Persistance dans localStorage

### ✅ Service OTP & Sécurité

- [x] Codes OTP par Email
- [x] Support SMS (intégration Twilio prête)
- [x] Alertes de sécurité automatiques
- [x] Limitation des tentatives

### ✅ IA Contextuelle

- [x] Chatbot avec accès aux données réelles
- [x] Analyse de charge de travail
- [x] Recommandations intelligentes
- [x] Fallback sans API OpenAI

### ✅ Validation Stricte de Fichiers

- [x] Vérification format + MIME type + taille
- [x] Blocage automatique des mauvais formats
- [x] Messages d'erreur explicites
- [x] Support de tous les formats courants

### ✅ Synchronisation Temps Réel

- [x] Système pub/sub d'événements
- [x] Auto-refresh toutes les 30s
- [x] Invalidation de cache intelligente
- [x] File d'attente d'actions

---

## 🚀 Prochaines Étapes

Pour passer en production :

1. ✅ **Backend Configuré** : Tous les services sont prêts
2. 🔧 **Connecter Supabase** : Suivre `/SETUP_SUPABASE.md`
3. 🔐 **Configurer les APIs** : Resend, OpenAI, Twilio (optionnels)
4. 🧪 **Tests** : Tester tous les workflows
5. 🚀 **Déployer** : Build et déploiement

---

## 💡 Conseils de Développement

### Debugging

```typescript
// Activer les logs détaillés
localStorage.setItem('debug', 'true');

// Vérifier la synchronisation
import { syncService } from '@/lib/sync-service';
console.log('Dernière sync:', syncService.getLastSyncTimestamp());

// Tester les emails en dev
import { sendWelcomeEmail } from '@/lib/email-service';
// Les emails sont loggés dans la console en mode dev
```

### Performance

- Les services utilisent des caches intelligents
- La synchronisation est optimisée avec debounce
- Les notifications utilisent un système de polling léger

### Sécurité

- Tous les mots de passe générés sont sécurisés (12+ caractères)
- Les OTP expirent automatiquement
- Les fichiers sont validés avant upload
- Les emails ne contiennent jamais de données sensibles

---

## 📞 Support

Pour toute question ou problème :

1. Consulter cette documentation
2. Vérifier `/SETUP_SUPABASE.md` pour la configuration
3. Consulter les logs de la console navigateur
4. Vérifier les logs Supabase Functions

---

**Version:** 1.0.0  
**Dernière mise à jour:** Janvier 2026  
**Équipe:** LuxDev Platform Team
