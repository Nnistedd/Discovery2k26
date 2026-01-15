# 🎨 Paramètres d'Apparence - Documentation

## Vue d'ensemble

Le module **Paramètres d'Apparence** offre une interface moderne et intuitive permettant aux utilisateurs de personnaliser complètement l'aspect visuel de la plateforme LuxDev.

## Fonctionnalités

### 1. Sélection du thème d'affichage
- **Clair** : Interface épurée avec fond blanc, idéale pour le travail en environnement lumineux
- **Sombre** : Réduit la fatigue oculaire, parfait pour les sessions prolongées
- **Automatique** : S'adapte automatiquement aux préférences système de l'utilisateur

### 2. Color Picker avec couleurs prédéfinies
Quatre palettes de couleurs professionnelles :
- **Bleu Professionnel** : Classique et fiable (#2563eb)
- **Violet Créatif** : Innovant et moderne (#8b5cf6)
- **Vert Éco** : Apaisant et naturel (#10b981)
- **Rouge Dynamique** : Énergique et impactant (#ef4444)

### 3. Aperçu en temps réel
Un panneau latéral affiche instantanément :
- Une carte d'exemple avec typographie
- Des boutons primaires et secondaires
- Un mini graphique coloré
- Des badges de statuts (succès, alerte, erreur)
- Les contrastes et la lisibilité

### 4. Réinitialisation du thème
Un bouton dédié permet de revenir aux paramètres par défaut en un clic.

## Architecture technique

### Fichiers créés/modifiés

#### Nouveau composant
- `/src/app/components/AppearanceSettings.tsx` : Composant principal des paramètres d'apparence

#### Modifications
- `/src/app/components/Settings.tsx` : Ajout d'un système d'onglets (Général / Apparence)

### Intégration avec SettingsContext

Le composant utilise le contexte global `SettingsContext` pour :
- Lire les paramètres actuels (`settings`)
- Mettre à jour les préférences (`updateSettings`)
- Réinitialiser aux valeurs par défaut (`resetSettings`)

```typescript
const { settings, updateSettings, resetSettings } = useSettings();
```

### Variables CSS personnalisées

Les couleurs sont appliquées via CSS custom properties dans `/src/app/contexts/SettingsContext.tsx` :

```typescript
root.style.setProperty('--color-primary', colors.primary);
root.style.setProperty('--color-primary-dark', colors.primaryDark);
root.style.setProperty('--color-primary-light', colors.primaryLight);
```

## Utilisation

### Accéder aux paramètres d'apparence

1. Cliquer sur "Paramètres" dans la sidebar
2. Sélectionner l'onglet "Apparence" avec l'icône ✨
3. Personnaliser les options
4. Les changements sont appliqués instantanément

### Navigation par onglets

L'écran Paramètres propose deux onglets :
- **Général** : Langue, IA, notifications push/email
- **Apparence** : Thème et couleurs (nouveau)

### Persistance des données

Tous les paramètres sont automatiquement sauvegardés dans `localStorage` sous la clé `luxdev_settings` et persistent entre les sessions.

## Design System

### Hiérarchie visuelle
- Header avec icône gradient
- Sections clairement délimitées avec bordures
- Cartes interactives avec hover states
- Checkmarks visuels pour les options sélectionnées

### Responsive Design
- Layout en colonnes sur desktop (2/3 contrôles + 1/3 aperçu)
- Grilles adaptatives pour les sélecteurs
- Sticky sidebar pour l'aperçu

### Accessibilité
- Contrastes respectés (WCAG AA)
- Focus states clairs
- Descriptions explicites pour chaque option
- Support du dark mode natif

## Composants utilisés

### Icônes (lucide-react)
- `Palette`, `Sun`, `Moon`, `Monitor`, `Check`, `RotateCcw`, `Sparkles`

### Graphiques (recharts)
- `BarChart` pour le mini graphique d'aperçu

### Notifications (sonner)
- Toasts de confirmation pour chaque action

## Variables de couleur définies

Les couleurs suivantes sont configurables :

| Variable CSS            | Description           | Exemple (Bleu)  |
|------------------------|----------------------|------------------|
| `--color-primary`       | Couleur principale   | #2563eb          |
| `--color-primary-dark`  | Variante sombre      | #1e40af          |
| `--color-primary-light` | Variante claire      | #3b82f6          |

## Thèmes disponibles

### Light Mode
```css
--background: #ffffff
--foreground: oklch(0.145 0 0)
--card: #ffffff
--border: rgba(0, 0, 0, 0.1)
```

### Dark Mode
```css
--background: oklch(0.145 0 0)
--foreground: oklch(0.985 0 0)
--card: oklch(0.145 0 0)
--border: oklch(0.269 0 0)
```

## Prochaines améliorations possibles

1. **Custom Color Picker** : Permettre la sélection de couleurs personnalisées (HSL/RGB)
2. **Thèmes prédéfinis** : Ajouter des thèmes complets (Corporate, Minimal, Colorful, etc.)
3. **Font Size Adjustment** : Contrôle de la taille de police globale
4. **Contrast Mode** : Mode haute contraste pour l'accessibilité
5. **Export/Import Settings** : Partager ses paramètres entre appareils
6. **Preview Multiple Pages** : Aperçu sur différentes pages de l'application

## Support et compatibilité

- ✅ React 18.3+
- ✅ Tailwind CSS 4.1+
- ✅ Navigateurs modernes (Chrome, Firefox, Safari, Edge)
- ✅ Responsive desktop/tablette/mobile
- ✅ Mode dark natif

## Intégration avec Figma

Ce composant est conçu pour être facilement intégrable avec Figma Design Systems :
- Utilise des design tokens (couleurs, espacements)
- Respecte les conventions de nommage
- Structure modulaire et réutilisable
- Documentation complète pour les développeurs

---

**Auteur** : LuxDev Development Team  
**Dernière mise à jour** : Janvier 2026  
**Version** : 1.0.0
