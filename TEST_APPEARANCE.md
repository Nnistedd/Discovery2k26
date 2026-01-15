# ✅ Plan de tests - Module Apparence v1.1.0

## Objectif
Valider que toutes les fonctionnalités du module de personnalisation d'apparence fonctionnent correctement.

---

## Préparation des tests

### Pré-requis
- [ ] Application déployée et accessible
- [ ] Navigateur à jour (Chrome, Firefox, Safari ou Edge)
- [ ] Console développeur ouverte (F12) pour voir les erreurs
- [ ] Compte utilisateur créé (n'importe quel rôle)

### Données de test
```javascript
// Paramètres par défaut
{
  "theme": "light",
  "colorScheme": "blue"
}
```

---

## Tests fonctionnels

### TEST 1 : Accès à la page Apparence
**Objectif** : Vérifier l'accès au nouveau module

| Étape | Action | Résultat attendu | ✅/❌ | Notes |
|-------|--------|------------------|-------|-------|
| 1.1 | Se connecter à l'application | Login réussi | | |
| 1.2 | Cliquer sur "Paramètres" dans la sidebar | Page Paramètres s'ouvre | | |
| 1.3 | Observer les onglets en haut | Deux onglets : "Général" et "✨ Apparence" | | |
| 1.4 | Cliquer sur l'onglet "Apparence" | Page d'apparence s'affiche | | |
| 1.5 | Vérifier le header | "🎨 Apparence" + description visible | | |
| 1.6 | Vérifier le bouton retour | "← Retour aux paramètres" visible | | |

**Résultat** : ☐ PASS ☐ FAIL  
**Commentaires** : _______________________________________________

---

### TEST 2 : Sélection de thème
**Objectif** : Vérifier que les thèmes s'appliquent correctement

| Étape | Action | Résultat attendu | ✅/❌ | Notes |
|-------|--------|------------------|-------|-------|
| 2.1 | Vérifier la section "Thème d'affichage" | 3 cartes visibles : Clair, Sombre, Auto | | |
| 2.2 | Cliquer sur "Sombre" | Toast de confirmation affiché | | |
| 2.3 | Observer l'UI | Toute l'application passe en dark mode | | |
| 2.4 | Vérifier la carte | Checkmark ✓ sur "Sombre" | | |
| 2.5 | Vérifier l'aperçu | Aperçu en dark mode | | |
| 2.6 | Cliquer sur "Clair" | Toast de confirmation + UI devient claire | | |
| 2.7 | Vérifier la carte | Checkmark ✓ sur "Clair" | | |
| 2.8 | Cliquer sur "Automatique" | Toast + Thème selon système | | |
| 2.9 | Changer préférence système | Thème s'adapte (si mode auto actif) | | |

**Résultat** : ☐ PASS ☐ FAIL  
**Commentaires** : _______________________________________________

---

### TEST 3 : Sélection de couleur
**Objectif** : Vérifier que les couleurs s'appliquent correctement

| Étape | Action | Résultat attendu | ✅/❌ | Notes |
|-------|--------|------------------|-------|-------|
| 3.1 | Vérifier la section "Couleur principale" | 4 cartes visibles avec gradients | | |
| 3.2 | Observer la couleur actuelle | Bleu par défaut avec checkmark ✓ | | |
| 3.3 | Cliquer sur "Violet Créatif" | Toast de confirmation affiché | | |
| 3.4 | Observer les boutons | Boutons deviennent violets (#8b5cf6) | | |
| 3.5 | Vérifier l'aperçu | Bouton "Primaire" est violet | | |
| 3.6 | Vérifier le graphique | Barres du graphique sont violettes | | |
| 3.7 | Cliquer sur "Vert Éco" | Toast + Boutons deviennent verts | | |
| 3.8 | Cliquer sur "Rouge Dynamique" | Toast + Boutons deviennent rouges | | |
| 3.9 | Cliquer sur "Bleu Professionnel" | Toast + Retour au bleu | | |

**Résultat** : ☐ PASS ☐ FAIL  
**Commentaires** : _______________________________________________

---

### TEST 4 : Aperçu en temps réel
**Objectif** : Vérifier que l'aperçu fonctionne correctement

| Étape | Action | Résultat attendu | ✅/❌ | Notes |
|-------|--------|------------------|-------|-------|
| 4.1 | Observer le panneau de droite | "Aperçu en temps réel" visible | | |
| 4.2 | Vérifier la carte d'exemple | Titre "Carte exemple" + texte visible | | |
| 4.3 | Vérifier les boutons | "Primaire" et "Secondaire" visibles | | |
| 4.4 | Vérifier le graphique | Mini graphique avec 4 barres visible | | |
| 4.5 | Vérifier les badges | 4 badges : Primaire, Succès, Alerte, Erreur | | |
| 4.6 | Vérifier l'info-bulle | Message "💡 Les modifications..." visible | | |
| 4.7 | Changer le thème en Sombre | Aperçu passe en dark mode instantanément | | |
| 4.8 | Changer la couleur en Violet | Bouton et graphique deviennent violets instantanément | | |

**Résultat** : ☐ PASS ☐ FAIL  
**Commentaires** : _______________________________________________

---

### TEST 5 : Réinitialisation
**Objectif** : Vérifier la réinitialisation des paramètres

| Étape | Action | Résultat attendu | ✅/❌ | Notes |
|-------|--------|------------------|-------|-------|
| 5.1 | Sélectionner "Sombre" + "Rouge" | Thème et couleur appliqués | | |
| 5.2 | Observer la section "Réinitialiser" | Titre + description + bouton visible | | |
| 5.3 | Cliquer sur "Réinitialiser" | Bouton affiche "Réinitialisation..." | | |
| 5.4 | Observer le changement | Icône tourne (animation spin) | | |
| 5.5 | Attendre 1 seconde | Toast de confirmation affiché | | |
| 5.6 | Vérifier le thème | Retour à "Clair" | | |
| 5.7 | Vérifier la couleur | Retour à "Bleu" | | |
| 5.8 | Vérifier l'aperçu | Aperçu revient aux valeurs par défaut | | |

**Résultat** : ☐ PASS ☐ FAIL  
**Commentaires** : _______________________________________________

---

### TEST 6 : Navigation
**Objectif** : Vérifier la navigation entre les onglets

| Étape | Action | Résultat attendu | ✅/❌ | Notes |
|-------|--------|------------------|-------|-------|
| 6.1 | Depuis la page Apparence | "← Retour aux paramètres" visible | | |
| 6.2 | Cliquer sur "Retour" | Retour sur l'onglet "Général" | | |
| 6.3 | Observer le contenu | Paramètres généraux affichés | | |
| 6.4 | Cliquer sur l'onglet "Apparence" | Retour sur la page d'apparence | | |
| 6.5 | Changer des paramètres | Thème sombre + couleur violette | | |
| 6.6 | Cliquer sur "Général" | Retour sur paramètres généraux | | |
| 6.7 | Vérifier l'UI | Reste en dark mode violet | | |
| 6.8 | Re-cliquer sur "Apparence" | Paramètres conservés (sombre + violet) | | |

**Résultat** : ☐ PASS ☐ FAIL  
**Commentaires** : _______________________________________________

---

### TEST 7 : Persistance des données
**Objectif** : Vérifier que les paramètres persistent

| Étape | Action | Résultat attendu | ✅/❌ | Notes |
|-------|--------|------------------|-------|-------|
| 7.1 | Sélectionner "Sombre" + "Vert" | Paramètres appliqués | | |
| 7.2 | Recharger la page (F5) | Page se recharge | | |
| 7.3 | Vérifier l'UI au chargement | UI reste en dark mode vert | | |
| 7.4 | Aller dans Paramètres > Apparence | Checkmarks sur "Sombre" et "Vert" | | |
| 7.5 | Se déconnecter | Déconnexion réussie | | |
| 7.6 | Se reconnecter | Login réussi | | |
| 7.7 | Vérifier l'UI | UI reste en dark mode vert | | |
| 7.8 | Fermer le navigateur | Navigateur fermé | | |
| 7.9 | Rouvrir et se connecter | Login réussi | | |
| 7.10 | Vérifier l'UI | UI reste en dark mode vert | | |

**Résultat** : ☐ PASS ☐ FAIL  
**Commentaires** : _______________________________________________

---

### TEST 8 : Responsive design
**Objectif** : Vérifier l'affichage sur différentes tailles d'écran

| Étape | Action | Résultat attendu | ✅/❌ | Notes |
|-------|--------|------------------|-------|-------|
| 8.1 | Ouvrir en plein écran (>1440px) | Layout 2/3 gauche + 1/3 droite | | |
| 8.2 | Vérifier l'aperçu | Sticky, reste visible au scroll | | |
| 8.3 | Réduire à 768px (tablette) | Layout devient 1 colonne | | |
| 8.4 | Vérifier l'aperçu | Aperçu en bas des contrôles | | |
| 8.5 | Réduire à 375px (mobile) | Layout mobile optimisé | | |
| 8.6 | Vérifier les cartes de thème | Grilles adaptées (colonnes réduites) | | |
| 8.7 | Vérifier les cartes de couleur | Grilles adaptées | | |
| 8.8 | Vérifier l'aperçu | Visible et lisible | | |

**Résultat** : ☐ PASS ☐ FAIL  
**Commentaires** : _______________________________________________

---

### TEST 9 : Intégration avec le reste de l'app
**Objectif** : Vérifier que les changements s'appliquent partout

| Étape | Action | Résultat attendu | ✅/❌ | Notes |
|-------|--------|------------------|-------|-------|
| 9.1 | Sélectionner "Sombre" + "Violet" | Paramètres appliqués | | |
| 9.2 | Aller sur le Dashboard | Dashboard en dark mode | | |
| 9.3 | Vérifier les boutons | Boutons primaires violets | | |
| 9.4 | Aller sur la page Projets | Projets en dark mode | | |
| 9.5 | Ouvrir le Chatbot | Chatbot en dark mode | | |
| 9.6 | Vérifier les graphiques | Couleurs violettes | | |
| 9.7 | Aller sur Utilisateurs | Users en dark mode | | |
| 9.8 | Vérifier la sidebar | Sidebar cohérente | | |
| 9.9 | Vérifier le header | Header cohérent | | |

**Résultat** : ☐ PASS ☐ FAIL  
**Commentaires** : _______________________________________________

---

### TEST 10 : Toasts et feedback
**Objectif** : Vérifier les messages de confirmation

| Étape | Action | Résultat attendu | ✅/❌ | Notes |
|-------|--------|------------------|-------|-------|
| 10.1 | Changer le thème en "Sombre" | Toast : "🎨 Thème 'Sombre' appliqué" | | |
| 10.2 | Observer le toast | Positionné top-right, disparaît après 4s | | |
| 10.3 | Changer la couleur en "Violet" | Toast : "✨ Couleur 'Violet Créatif' appliquée" | | |
| 10.4 | Cliquer sur "Réinitialiser" | Toast : "🔄 Thème réinitialisé..." | | |
| 10.5 | Changer thème puis couleur rapidement | 2 toasts distincts empilés | | |

**Résultat** : ☐ PASS ☐ FAIL  
**Commentaires** : _______________________________________________

---

## Tests non-fonctionnels

### TEST 11 : Performance
**Objectif** : Vérifier que l'UI reste fluide

| Métrique | Cible | Mesuré | ✅/❌ | Notes |
|----------|-------|--------|-------|-------|
| Temps de chargement page | < 1s | | | |
| Changement de thème | < 100ms | | | |
| Changement de couleur | < 100ms | | | |
| Rendu du graphique | < 500ms | | | |
| Réinitialisation | < 1s | | | |

**Résultat** : ☐ PASS ☐ FAIL  
**Commentaires** : _______________________________________________

---

### TEST 12 : Accessibilité
**Objectif** : Vérifier l'accessibilité

| Étape | Action | Résultat attendu | ✅/❌ | Notes |
|-------|--------|------------------|-------|-------|
| 12.1 | Naviguer avec Tab | Focus visible sur tous les éléments | | |
| 12.2 | Sélectionner avec Espace | Cartes sélectionnables au clavier | | |
| 12.3 | Vérifier les contrastes (light) | Tous les textes lisibles | | |
| 12.4 | Vérifier les contrastes (dark) | Tous les textes lisibles | | |
| 12.5 | Zoomer à 200% | Interface reste utilisable | | |
| 12.6 | Tester avec screen reader | Éléments annoncés correctement | | |

**Résultat** : ☐ PASS ☐ FAIL  
**Commentaires** : _______________________________________________

---

### TEST 13 : Compatibilité navigateurs
**Objectif** : Vérifier le fonctionnement sur différents navigateurs

| Navigateur | Version | Thèmes OK | Couleurs OK | Aperçu OK | ✅/❌ | Notes |
|------------|---------|-----------|-------------|-----------|-------|-------|
| Chrome | 90+ | | | | | |
| Firefox | 88+ | | | | | |
| Safari | 14+ | | | | | |
| Edge | 90+ | | | | | |

**Résultat** : ☐ PASS ☐ FAIL  
**Commentaires** : _______________________________________________

---

### TEST 14 : Erreurs et edge cases
**Objectif** : Tester les cas limites

| Étape | Action | Résultat attendu | ✅/❌ | Notes |
|-------|--------|------------------|-------|-------|
| 14.1 | Vider localStorage puis recharger | Paramètres par défaut appliqués | | |
| 14.2 | Corrompre localStorage | Fallback sur paramètres par défaut | | |
| 14.3 | Désactiver JavaScript | Page ne se charge pas (attendu) | | |
| 14.4 | Connexion lente | Aperçu se charge quand même | | |
| 14.5 | Cliquer rapidement sur 10 couleurs | Pas de bug, dernier choix appliqué | | |
| 14.6 | Ouvrir dans un onglet privé | Paramètres par défaut | | |
| 14.7 | Fermer sans sauvegarder | Paramètres déjà sauvegardés auto | | |

**Résultat** : ☐ PASS ☐ FAIL  
**Commentaires** : _______________________________________________

---

## Tests de régression

### TEST 15 : Fonctionnalités existantes
**Objectif** : Vérifier qu'aucune régression n'a été introduite

| Fonctionnalité | État avant | État après | ✅/❌ | Notes |
|----------------|------------|------------|-------|-------|
| Login | Fonctionne | | | |
| Dashboard | Fonctionne | | | |
| Gestion projets | Fonctionne | | | |
| Gestion livrables | Fonctionne | | | |
| Upload fichiers | Fonctionne | | | |
| Notifications | Fonctionne | | | |
| Chatbot | Fonctionne | | | |
| Paramètres généraux | Fonctionne | | | |

**Résultat** : ☐ PASS ☐ FAIL  
**Commentaires** : _______________________________________________

---

## Résumé des tests

### Statistiques

```
Total de tests : 15
Tests passés : ___
Tests échoués : ___
Taux de réussite : ____%
```

### Bugs identifiés

| ID | Sévérité | Description | Étapes de reproduction | Statut |
|----|----------|-------------|----------------------|--------|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

**Légende sévérité** :
- 🔴 Critique : Bloquant
- 🟠 Majeur : Fonctionnalité cassée
- 🟡 Mineur : Bug cosmétique
- 🟢 Trivial : Suggestion

---

## Validation finale

### Checklist de validation

- [ ] Tous les tests fonctionnels passent
- [ ] Tous les tests non-fonctionnels passent
- [ ] Aucune régression détectée
- [ ] Performance acceptable (< 1s)
- [ ] Compatible tous navigateurs
- [ ] Accessible (WCAG AA)
- [ ] Responsive (desktop/tablette/mobile)
- [ ] Documentation complète disponible
- [ ] Aucun bug critique identifié

### Décision

☐ **APPROUVÉ** - Prêt pour production  
☐ **APPROUVÉ AVEC RÉSERVES** - Corrections mineures nécessaires  
☐ **REJETÉ** - Corrections majeures nécessaires

### Signatures

**Testeur** : _______________________  Date : __________

**Développeur** : _______________________  Date : __________

**Chef de projet** : _______________________  Date : __________

---

## Annexes

### Captures d'écran

Joindre les captures pour :
- [ ] Page Apparence (light mode)
- [ ] Page Apparence (dark mode)
- [ ] Aperçu en temps réel
- [ ] Sélection de thème
- [ ] Sélection de couleur
- [ ] Toasts de confirmation
- [ ] Vue responsive mobile
- [ ] Vue responsive tablette

### Logs

Joindre les logs console pour :
- [ ] Chargement de la page
- [ ] Changement de thème
- [ ] Changement de couleur
- [ ] Réinitialisation
- [ ] Erreurs éventuelles

---

**Version du document** : 1.0  
**Date de création** : 14 janvier 2026  
**Auteur** : LuxDev QA Team
