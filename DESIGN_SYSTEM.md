# 🎨 LuxDev - Charte Graphique Institutionnelle

## Vue d'ensemble

L'application de suivi de projets LuxDev a été entièrement redessinée selon les standards institutionnels luxembourgeois avec une identité visuelle professionnelle, moderne et accessible.

---

## 🎨 Palette de Couleurs

### Couleurs Principales

| Couleur | Code Hex | Usage |
|---------|----------|-------|
| **Bleu Foncé** | `#003366` | Textes titres, sidebar background |
| **Bleu Principal** | `#0066CC` | Boutons primaires, liens |
| **Bleu Clair** | `#3399FF` | Hover states, accents |
| **Orange** | `#FF6B35` | CTA secondaires, badges |
| **Orange Clair** | `#FF8C5A` | Hover sur CTA |

### Couleurs Neutres

| Couleur | Code Hex | Usage |
|---------|----------|-------|
| **Gris 50** | `#F8F9FA` | Fond principal (background) |
| **Gris 100** | `#E9ECEF` | Fond cards secondaires |
| **Gris 200** | `#DEE2E6` | Bordures |
| **Gris 500** | `#6C757D` | Textes secondaires |
| **Gris 900** | `#212529` | Textes principaux |

### Couleurs de Statut

| Couleur | Code Hex | Usage |
|---------|----------|-------|
| **Succès** | `#28A745` | États positifs |
| **Warning** | `#FFC107` | Alertes modérées |
| **Danger** | `#DC3545` | Erreurs, retards |
| **Info** | `#17A2B8` | Informations |

---

## 🔤 Typographie

### Font Stack
```css
font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
```

### Hiérarchie

- **H1**: 2rem (32px), font-weight: 600, couleur: `#003366`
- **H2**: 1.5rem (24px), font-weight: 600, couleur: `#003366`
- **H3**: 1.25rem (20px), font-weight: 600, couleur: `#495057`
- **H4**: 1.125rem (18px), font-weight: 600
- **Body**: 0.9375rem (15px), font-weight: 400
- **Small**: 0.875rem (14px)

---

## 🧩 Composants Principaux

### 1. **Header** (Barre supérieure)
- Hauteur: `80px` (20 Tailwind units)
- Fond: Blanc avec bordure inférieure bleue `2px solid #0066CC`
- Logo LuxDev avec gradient orange
- Barre de recherche centrale
- Bouton "Assistant IA" avec gradient orange
- Notifications avec compteur badge orange
- Menu utilisateur avec avatar gradient bleu

### 2. **Sidebar** (Navigation latérale)
- Largeur: `288px` (72 Tailwind units) / `80px` (20 units) réduite
- Fond: Gradient `from-[#003366] to-[#001a33]`
- Bouton toggle orange flottant
- Items de menu avec hover et état actif (gradient orange)
- Footer avec statut système

### 3. **Dashboard Cards**
- Cartes blanches avec ombre `shadow-lg`
- Bordure: `1px solid #DEE2E6`
- Header avec gradient bleu ou orange
- Icons dans cercles avec gradients
- Badges de statut colorés
- Barre d'accent en bas (gradient)

### 4. **Login Page**
- Background avec décoration (cercles flous gradient)
- Card centrale avec header gradient bleu
- Logo orange en haut
- Champs avec icons
- Bouton avec gradient bleu
- Informations de demo avec fond dégradé

### 5. **Notifications**
- Dropdown width: `384px` (96 units)
- Header gradient bleu avec badge orange
- Items avec indicateur de priorité (point coloré)
- Hover: fond gris clair
- États non-lus: fond bleu très clair

---

## 🎯 États et Interactions

### Boutons

#### Primaire (Bleu)
```css
bg-gradient-to-r from-[#0066CC] to-[#3399FF]
hover:from-[#003366] hover:to-[#0066CC]
shadow-lg hover:shadow-xl
```

#### Secondaire (Orange)
```css
bg-gradient-to-r from-[#FF6B35] to-[#FF8C5A]
hover:from-[#FF8C5A] hover:to-[#FF6B35]
shadow-lg hover:shadow-xl
```

### Cards
```css
border: 1px solid #DEE2E6
shadow-lg
hover:shadow-xl
transition-all
```

### Navigation Active
```css
bg-gradient-to-r from-[#FF6B35] to-[#FF8C5A]
text-white
shadow-lg
scale-105
```

---

## 📱 Responsive Design

### Breakpoints
- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

### Adaptations Mobile
- Header réduit à 64px
- Sidebar cachée avec menu hamburger
- Cards en colonne unique
- Bouton chat flottant avec animation bounce

---

## ♿ Accessibilité

- Contraste minimum WCAG AA respecté
- Tous les boutons ont des états focus visibles
- Textes alternatifs pour les icônes
- Navigation au clavier supportée
- Taille de police minimale: 14px

---

## 🎨 Personnalisation Background

Le système permet de personnaliser **UNIQUEMENT** la couleur de fond de l'application via:

**Paramètres > Apparence > Couleur de fond**

8 couleurs prédéfinies + color picker personnalisé:
- LuxDev Défaut: `#F8F9FA`
- Bleu Clair: `#EBF4FF`
- Bleu Doux: `#E6F2FF`
- Orange Clair: `#FFF4EF`
- Neutre Chaud: `#F5F5F0`
- Gris Clair: `#F0F2F5`
- Blanc Pur: `#FFFFFF`
- Crème: `#FAFAF8`

**Note importante**: La personnalisation n'affecte que le fond principal. Les composants (boutons, cartes, etc.) conservent leurs couleurs d'origine.

---

## 📦 Fichiers Modifiés

### Styles
- `/src/styles/theme.css` - Palette complète LuxDev

### Composants Principaux
- `/src/app/components/Header.tsx` - Header institutionnel
- `/src/app/components/Sidebar.tsx` - Sidebar avec gradient
- `/src/app/components/Login.tsx` - Page login moderne
- `/src/app/components/SuperAdminDashboard.tsx` - Dashboard redesigné
- `/src/app/components/AppearanceSettings.tsx` - Couleurs LuxDev

### Composants UI
- `/src/app/components/ui/StatsCard.tsx` - Card statistiques réutilisable

### Contextes
- `/src/app/contexts/SettingsContext.tsx` - Background color management

---

## 🚀 Utilisation

### Importer les couleurs dans un composant

```tsx
// Utiliser les classes Tailwind avec les couleurs LuxDev
<div className="bg-[#F8F9FA] text-[#212529]">
  <h1 className="text-[#003366]">Titre</h1>
  <button className="bg-gradient-to-r from-[#0066CC] to-[#3399FF]">
    Action
  </button>
</div>
```

### Utiliser les variables CSS

```css
/* Dans un fichier CSS */
.custom-element {
  background-color: var(--luxdev-blue);
  color: var(--luxdev-gray-900);
}
```

---

## ✨ Fonctionnalités Design

### Gradients
Utilisés pour:
- Boutons d'action (bleu, orange)
- Headers de cards
- Backgrounds sidebar
- Icons backgrounds
- Hovers et états actifs

### Shadows
Hiérarchie des ombres:
- `shadow-sm`: Élévation légère
- `shadow-md`: Élévation standard
- `shadow-lg`: Élévation importante
- `shadow-xl`: Élévation maximale
- `shadow-2xl`: Élévation dramatique (modals)

### Animations
- `transition-all` sur tous les éléments interactifs
- `hover:scale-*` sur les cards et icons
- `animate-bounce` sur le bouton chat flottant
- `animate-spin` sur les loaders
- `animate-pulse` sur les indicateurs de statut

---

## 📞 Support

Pour toute question concernant la charte graphique ou l'implémentation:
- Documentation: Ce fichier
- Thème CSS: `/src/styles/theme.css`
- Exemples: Tous les composants dans `/src/app/components/`

---

**© 2026 LuxDev - Agence luxembourgeoise pour la Coopération au Développement**
