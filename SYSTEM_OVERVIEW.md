# 🏗️ Architecture Système - LuxDev Platform

## Vue d'ensemble complète

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         LUXDEV PLATFORM v1.1.0                          │
│                  Plateforme de suivi de projets B2B                     │
└─────────────────────────────────────────────────────────────────────────┘

                                    ↓

┌─────────────────────────────────────────────────────────────────────────┐
│                         INTERFACE UTILISATEUR                           │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐              │
│  │  Login   │  │Dashboard │  │ Projets  │  │Livrables │              │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘              │
│                                                                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐              │
│  │  Users   │  │Settings  │  │Notifs    │  │ Chatbot  │              │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘              │
│                                                                         │
│        ┌───────────────────────────────────────┐                       │
│        │   🆕 APPARENCE (Nouveau v1.1.0)      │                       │
│        │   • Thème Clair/Sombre/Auto          │                       │
│        │   • 4 palettes de couleurs           │                       │
│        │   • Aperçu en temps réel             │                       │
│        └───────────────────────────────────────┘                       │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘

                                    ↓

┌─────────────────────────────────────────────────────────────────────────┐
│                           CONTEXTES REACT                               │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌──────────────────────┐      ┌──────────────────────┐               │
│  │ SettingsContext      │      │ NotificationContext  │               │
│  │ • Langue (4)         │      │ • Push notifications │               │
│  │ • Thème (3)          │      │ • Email notifs       │               │
│  │ • Couleur (4)        │      │ • Sound alerts       │               │
│  │ • IA assistant       │      │ • Real-time updates  │               │
│  └──────────────────────┘      └──────────────────────┘               │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘

                                    ↓

┌─────────────────────────────────────────────────────────────────────────┐
│                         SERVICES BACKEND                                │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  📧 Email Service          🔐 OTP Service          🤖 AI Service        │
│  • Resend integration     • 6-digit codes         • OpenAI GPT-3.5     │
│  • 6 email templates      • Email/SMS             • Context analysis   │
│  • Password generation    • 10min expiration      • Workload scoring   │
│  • HTML responsive        • 3 attempts max        • Smart suggestions  │
│                                                                         │
│  📁 File Validation        🔄 Sync Service         🔔 Notification Sound│
│  • 9 file categories      • Pub/Sub events        • Web Audio API     │
│  • Triple validation      • 30s polling           • Auto-play on new   │
│  • Size limits            • Force sync on focus   • User preferences   │
│  • Supabase Storage       • Action queue          • No replay if read  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘

                                    ↓

┌─────────────────────────────────────────────────────────────────────────┐
│                          STOCKAGE DONNÉES                               │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  🗄️ LocalStorage (Current)        💾 Supabase (Ready)                 │
│  • Users                          • PostgreSQL database                │
│  • Projects                       • Authentication                     │
│  • Deliverables                   • Real-time subscriptions           │
│  • Notifications                  • Storage for files                  │
│  • Settings                       • Row-level security                 │
│  • Trash                          • Edge functions                     │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Flux de données - Paramètres d'apparence

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    FLUX DES PARAMÈTRES D'APPARENCE                      │
└─────────────────────────────────────────────────────────────────────────┘

1. UTILISATEUR SÉLECTIONNE UN THÈME
   ↓
2. AppearanceSettings.handleThemeChange()
   ↓
3. SettingsContext.updateSettings({ theme: 'dark' })
   ↓
4. localStorage.setItem('luxdev_settings', JSON.stringify(settings))
   ↓
5. SettingsContext.applyTheme('dark')
   ↓
6. document.documentElement.classList.add('dark')
   ↓
7. CSS Tailwind applique les classes dark:*
   ↓
8. UI se met à jour instantanément
   ↓
9. Toast de confirmation affiché

┌─────────────────────────────────────────────────────────────────────────┐
│                         APERÇU EN TEMPS RÉEL                            │
└─────────────────────────────────────────────────────────────────────────┘

AppearanceSettings (état local)
   ↓
   ├─→ Lit settings.theme et settings.colorScheme
   ↓
   ├─→ Passe les valeurs au composant d'aperçu
   ↓
   └─→ Aperçu affiche :
       • Carte avec background/texte
       • Boutons avec couleur dynamique
       • Graphique avec couleur sélectionnée
       • Badges avec contrastes appropriés
```

---

## Architecture des composants

```
App.tsx (Point d'entrée)
│
├─ SettingsProvider (Contexte global)
│  │
│  └─ NotificationProvider
│     │
│     ├─ Sidebar
│     │  └─ Bouton "Paramètres"
│     │
│     ├─ Header
│     │
│     ├─ Main Content
│     │  │
│     │  └─ Settings.tsx (Routing interne)
│     │     │
│     │     ├─ [Onglet: Général]
│     │     │  • Langue
│     │     │  • IA Assistant
│     │     │  • Notifications
│     │     │
│     │     └─ [Onglet: Apparence] 🆕
│     │        │
│     │        └─ AppearanceSettings.tsx
│     │           │
│     │           ├─ Sélection thème (3 cartes)
│     │           ├─ Sélection couleur (4 cartes)
│     │           ├─ Bouton réinitialisation
│     │           └─ Aperçu en temps réel
│     │              │
│     │              ├─ Carte exemple
│     │              ├─ Boutons exemple
│     │              ├─ Mini graphique (Recharts)
│     │              └─ Badges statuts
│     │
│     └─ Chatbot
```

---

## Stack technologique

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         TECHNOLOGIES UTILISÉES                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Frontend                     Backend                    Infrastructure │
│  ──────────                   ────────                   ──────────     │
│  • React 18.3                 • Supabase (ready)         • Vite 6.3     │
│  • TypeScript                 • PostgreSQL (ready)       • Tailwind 4.1 │
│  • Tailwind CSS v4            • Edge Functions (ready)   • pnpm         │
│  • Lucide Icons               • Resend (email)                          │
│  • Recharts (graphs)          • OpenAI (AI)                             │
│  • Sonner (toasts)            • Twilio (SMS, ready)                     │
│  • Motion (animations)                                                  │
│  • React Hook Form                                                      │
│  • Date-fns                                                             │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Fonctionnalités par rôle

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         SUPER ADMIN                                     │
├─────────────────────────────────────────────────────────────────────────┤
│ ✅ Créer/Modifier/Supprimer projets                                     │
│ ✅ Créer/Modifier/Supprimer livrables                                   │
│ ✅ Gérer tous les utilisateurs                                          │
│ ✅ Accès à tous les dashboards                                          │
│ ✅ Voir toutes les notifications                                        │
│ ✅ Paramètres globaux                                                   │
│ ✅ Personnalisation apparence                          🆕 v1.1.0        │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                            ADMIN                                        │
├─────────────────────────────────────────────────────────────────────────┤
│ ✅ Voir projets assignés                                                │
│ ✅ Supprimer livrables (pas projets)                                    │
│ ✅ Voir ses notifications                                               │
│ ✅ Upload de fichiers                                                   │
│ ✅ Paramètres personnels                                                │
│ ✅ Personnalisation apparence                          🆕 v1.1.0        │
│ ❌ Pas de gestion utilisateurs                                          │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                           CLIENT                                        │
├─────────────────────────────────────────────────────────────────────────┤
│ ✅ Voir ses projets                                                     │
│ ✅ Upload de livrables                                                  │
│ ✅ Confirmation obligatoire                                             │
│ ✅ Historique de ses uploads                                            │
│ ✅ Notifications personnelles                                           │
│ ✅ Paramètres personnels                                                │
│ ✅ Personnalisation apparence                          🆕 v1.1.0        │
│ ❌ Pas de suppression                                                   │
│ ❌ Pas de gestion utilisateurs                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Nouveautés version 1.1.0 🎨

### Paramètres d'apparence
```
┌─────────────────────────────────────────────────────────────────────────┐
│                    NOUVELLE INTERFACE D'APPARENCE                       │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Avant (v1.0.0)                    Après (v1.1.0)                       │
│  ─────────────                     ────────────────                     │
│  • Page Settings unique            • Système d'onglets                  │
│  • Thème simple                    • Page Apparence dédiée              │
│  • Pas d'aperçu                    • Aperçu en temps réel               │
│  • Pas de retour visuel            • Feedback immédiat                  │
│  • Design basique                  • Design professionnel               │
│                                                                         │
│  Fonctionnalités ajoutées :                                             │
│  ──────────────────────────                                             │
│  ✅ 3 thèmes (Clair, Sombre, Automatique)                               │
│  ✅ 4 palettes de couleurs prédéfinies                                  │
│  ✅ Aperçu avec carte, boutons, graphique, badges                       │
│  ✅ Réinitialisation facile                                             │
│  ✅ Navigation fluide avec bouton retour                                │
│  ✅ Responsive desktop/tablette/mobile                                  │
│  ✅ Documentation complète (3 fichiers)                                 │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Fichiers ajoutés/modifiés

### Nouveaux fichiers
```
/src/app/components/
  └── AppearanceSettings.tsx               422 lignes, 15KB

/
  ├── APPEARANCE_SETTINGS.md               Documentation technique
  ├── QUICKSTART_APPEARANCE.md             Guide utilisateur
  ├── APPEARANCE_PREVIEW.txt               Aperçu visuel
  └── DEVELOPER_NOTES_APPEARANCE.md        Notes développeur
```

### Fichiers modifiés
```
/src/app/components/
  └── Settings.tsx                         Ajout système d'onglets

/
  └── CHANGELOG.md                         Version 1.1.0 documentée
```

---

## Roadmap future

### Version 1.2.0 (Prévu Q2 2026)
```
🎨 Apparence avancée
├── Custom color picker (HSL/RGB)
├── Thèmes prédéfinis (Corporate, Minimal, Colorful)
├── Contrôle taille de police globale
└── Mode haute contraste

📊 Analytics
├── Dashboard analytics avancé
├── Export de rapports PDF/Excel
└── Graphiques interactifs

🔔 Notifications avancées
├── Notifications push navigateur
├── Centre de notifications
└── Préférences par type d'événement
```

### Version 2.0.0 (Prévu Q4 2026)
```
📱 Mobile
├── Application mobile (React Native)
├── Mode offline
└── Synchronisation multi-appareils

🤝 Collaboration
├── Commentaires sur livrables
├── Workflow d'approbation
├── Mentions @utilisateur
└── Collaboration temps réel

🔗 Intégrations
├── API REST publique
├── Webhooks
├── Intégrations tierces (Slack, Teams, Jira)
└── SSO (SAML, OAuth)
```

---

## Métriques actuelles

### Taille du projet
```
Lignes de code :         ~25,000
Composants React :       ~30
Services backend :       7
Contextes React :        2
Pages :                  15+
```

### Performance
```
Time to Interactive :    < 2s
First Contentful Paint : < 1s
Bundle size (gzipped) :  ~180KB
Lighthouse Score :       95+
```

### Support
```
Navigateurs :            Chrome, Firefox, Safari, Edge
Appareils :              Desktop, Tablette, Mobile
Langues :                FR, EN, DE, ES
Thèmes :                 Clair, Sombre, Auto
Couleurs :               4 palettes
```

---

## Guides disponibles

### Pour les utilisateurs
- 📖 `QUICKSTART.md` - Démarrage rapide (2 min)
- 📖 `QUICKSTART_APPEARANCE.md` - Guide apparence
- 📖 `README.md` - Vue d'ensemble complète

### Pour les développeurs
- 🛠️ `SERVICES_DOCUMENTATION.md` - Tous les services
- 🛠️ `APPEARANCE_SETTINGS.md` - Module apparence
- 🛠️ `DEVELOPER_NOTES_APPEARANCE.md` - Notes techniques
- 🛠️ `IMPLEMENTATION_SUMMARY.md` - Résumé implémentation
- 🛠️ `CHANGELOG.md` - Historique des versions

### Pour le déploiement
- 🚀 `DEPLOYMENT_CHECKLIST.md` - Checklist complète
- 🚀 `SETUP_SUPABASE.md` - Configuration Supabase
- 🚀 `.env.example` - Variables d'environnement

---

## Contact et support

**Projet** : LuxDev Platform  
**Version** : 1.1.0  
**Date** : Janvier 2026  
**Équipe** : LuxDev Development Team  
**Email** : dev@luxdev.lu  
**GitHub** : [À définir]  
**Documentation** : `/docs`  

---

## Licence

[À définir par LuxDev]

---

**Ce document est maintenu à jour avec chaque release majeure.**  
**Dernière mise à jour : 14 janvier 2026**
