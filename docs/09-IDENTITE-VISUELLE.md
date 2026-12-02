# 09 — Identité visuelle WasteConnect

> **Statut** : direction artistique appliquée à la page publique et au
> prototype — à valider.
> **Date** : 02/12/2026.
> **Référence principale** : `03_SPECIFICATIONS_UX_UI.md` §17–20.
> **Base** : tokens Genesis, déclinés pour WasteConnect.

---

## 1. Intention — « Cadastre vivant »

WasteConnect est un réseau territorial de besoins, de capacités et de
matières. L'identité s'inspire d'un **cadastre de terrain** : zones, lignes,
relevés, itinéraires, matières. Elle doit évoquer la précision, la confiance
et la circulation, sans reprendre les clichés « éco » (feuilles, vert partout,
pictogrammes de recyclage).

La direction retenue :

- fond **chalk froid**, pas crème ;
- encre **forêt profonde** ;
- accent **vert forêt** pour l'action ;
- **terre brûlée** utilisée rarement pour les itinéraires et alertes ;
- typographie **sans-serif** (Manrope) + **mono** (IBM Plex Mono) ;
- **carte territoriale dessinée** comme motif distinctif ;
- sections par **filets et compositions**, pas par cartes empilées ;
- **un seul moment de mouvement** au chargement.

Cette direction évite volontairement le combo générique
« crème + serif + terracotta + cartes arrondies » et les libellés
tout-en-majuscules.

---

## 2. Palette

| Token | Hex | Usage | Contraste |
|---|---|---|---|
| `--wc-bg` | `#F1F3EE` | Fond chalk | Encre 15,02:1 |
| `--wc-surface` | `#FFFFFF` | Surfaces | — |
| `--wc-surface-2` | `#E4EAE3` | Bandes alternées | — |
| `--wc-surface-3` | `#F8F9F5` | Surface claire | — |
| `--wc-ink` | `#14201A` | Texte principal | 15,02:1 |
| `--wc-muted` | `#536257` | Texte secondaire | 5,78:1 |
| `--wc-faint` | `#6E7B72` | Texte tertiaire | À vérifier au cas par cas |
| `--wc-line` | `#D3DBD2` | Filets | — |
| `--wc-line-2` | `#E7ECE6` | Filets légers | — |
| `--wc-navy` | `#0F2E22` | Fonds profonds, footer | — |
| `--wc-navy-2` | `#17452F` | Surfaces sur fond forêt | — |
| `--wc-navy-ink` | `#D9E6DD` | Texte sur forêt | 11,37:1 |
| `--wc-navy-dim` | `#9DB6A7` | Texte secondaire sur forêt | — |
| `--wc-accent` | `#1F5A3D` | Actions, liens | Blanc 8,11:1 |
| `--wc-accent-hover` | `#17472F` | Hover | — |
| `--wc-accent-2` | `#E0EEE5` | Fonds d'accent | — |
| `--wc-accent-ink` | `#FFFFFF` | Texte sur accent | 8,11:1 |
| `--wc-mark` | `#C2410C` | Itinéraires, signal rare | Blanc 5,18:1 |
| `--wc-mark-ink` | `#7C2D12` | Texte terre | — |
| `--wc-focus` | `#2E7D4F` | Focus clavier | 5,05:1 sur blanc |
| `--wc-selection` | `#D8E8DE` | Sélection | — |

Statuts : succès `#1D8556`, avertissement `#A86A12`, critique `#BF3A2F`,
information `#0E7490`, avec leurs fonds/textes Genesis.

---

## 3. Typographie

- **Manrope** : titres, corps, boutons, navigation.
- **IBM Plex Mono** : codes, zones, statuts, micro-données, libellés de
  formulaire.
- Échelle : `clamp(2.75rem, 6vw, 5rem)` pour le display, puis H1/H2/H3,
  corps, small, micro.
- Interlignes généreux, longueur de ligne < 80 caractères.
- Pas de majuscules décoratives systématiques ; les libellés sont en
  casse de phrase.
- Les polices sont chargées via `next/font` et auto-hébergées au build.
  Fallbacks système définis.

---

## 4. Logo

Marque **réseau en cycle** : quatre nœuds reliés par des arcs, avec un
cercle central discret. Elle évoque le réseau territorial et la circulation
des matières, sans feuille ni flèche de recyclage.

- Fond vert forêt, trait clair.
- Lisible en 24 px.
- Déclinée en clair et en inverse.
- Le nom « WasteConnect » est en Manrope, avec « Connect » en accent.

Aucun logo externe n'est utilisé. Le logo définitif reste à valider.

---

## 5. Composants

| Composant | Usage |
|---|---|
| `Button` / `ButtonLink` | Actions primaires, secondaires, fantômes, signaux, inverses |
| `Badge` | Statuts, prototype, catégories |
| `Field` | Formulaire, hint, erreur, input 16 px |
| `Progress` | Progression d'un parcours |
| `Logo` | Marque claire/inverse |
| `SectionLabel` | Repère de section, casse de phrase, point coloré |
| `TerritoryMap` | Illustration territoriale animée |

Règles : tokens uniquement, focus visible, zones tactiles ≥ 44 px,
contrastes AA, pas de composant qui imite un autre avec un comportement
différent.

---

## 6. Mouvement

- Entrée hero : 700 ms, `cubic-bezier(0.16,1,0.3,1)`.
- Tracé carte : 1100 ms, une seule fois.
- Nœuds : 500 ms.
- Transition d'étape : 320 ms.
- Hover/focus : 120–180 ms.

Aucune animation ne bloque une action, ne masque une information ou ne
porte seule un statut. `prefers-reduced-motion` désactive les animations
non essentielles.

---

## 7. Accessibilité

- Contraste AA sur les textes principaux.
- Focus visible sur tous les éléments interactifs.
- Pas d'information uniquement par la couleur.
- Libellés explicites, `aria-live` pour les étapes du prototype.
- Inputs à 16 px pour éviter le zoom iOS.
- `min-h-dvh`, `safe-area-inset-bottom` sur les barres mobiles.
- Navigation clavier et `details/summary` natifs.
- Aucune ressource externe à l'exécution.

---

## 8. À faire / à ne pas faire

**À faire**

- Utiliser le vert forêt pour l'action, la terre pour le signal rare.
- Laisser respirer les sections ; préférer les filets aux cartes.
- Utiliser la carte et les codes mono comme motifs propres.
- Écrire des libellés courts, actifs, en casse de phrase.
- Tester sur mobile réel avant validation.

**À ne pas faire**

- Fond crème + serif + terracotta + cartes arrondies (combo générique).
- Feuilles, pictogrammes de recyclage répétés, vert néon.
- Libellés tout-en-majuscules et numérotation décorative.
- Ombres lourdes, verre, dégradés gratuits.
- Chiffres, témoignages ou partenaires inventés.
- Promesse de recyclage sans preuve.

---

## 9. Application

| Élément | Tokens |
|---|---|
| Page publique | `bg`, `surface`, `ink`, `muted`, `accent` |
| Hero | `navy`, `navy-ink`, `accent-2`, `mark` |
| Profils / étapes | `surface`, `line`, `ink`, `muted` |
| Statuts | `success`, `warn`, `crit`, `info` |
| Prototype | `surface`, `accent`, `warn-bg`, `progress` |
| Back-office | `navy` sidebar, `surface` contenu |

---

## 10. Décisions ouvertes

- Validation du logo définitif.
- Photographies/illustrations : aucune pour l'instant.
- Mode sombre : non prioritaire.
- Déclinaison par espace : à étudier sans multiplier les identités.
- Tests sur appareils Android modestes réels.
