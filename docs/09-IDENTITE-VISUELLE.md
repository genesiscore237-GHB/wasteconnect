# 09 — Identité visuelle WasteConnect

> **Statut** : proposition de charte appliquée à la page publique — à valider
> par le porteur.
> **Date** : 01/12/2026.
> **Base** : tokens Genesis Core
> (`libracore-platform/DOC/CHARTE-GRAPHIQUE/design-tokens.json`), déclinés pour
> la solution WasteConnect.

---

## 1. Intention

WasteConnect doit évoquer :

- **le territoire** : proximité, zones, réseau, ancrage local ;
- **la matière** : recyclage, tri, valorisation, économie circulaire ;
- **la confiance** : vérification, preuves, traçabilité, sobriété ;
- **l'action** : collecter, transporter, acheter, vendre, transformer.

La palette ne doit pas être un « greenwashing » décoratif. Le vert est utilisé
comme **couleur d'action et de confiance**, pas comme fond permanent. Les
couleurs terre rappellent la matière et le compost. Le bleu reste réservé à
l'information et à l'eau.

---

## 2. Palette

### 2.1 Fondations

| Token | Hex | Usage | Contraste |
|---|---|---|---|
| `--wc-bg` | `#F5F2E9` | Fond général, papier recyclé | Texte `ink` : 13,29:1 |
| `--wc-surface` | `#FFFFFF` | Cartes, formulaires | — |
| `--wc-surface-2` | `#E7EDE7` | Sections alternées, badges | — |
| `--wc-surface-3` | `#FAF9F4` | Surface secondaire claire | — |
| `--wc-ink` | `#1E2A24` | Texte principal | 13,29:1 sur `bg` |
| `--wc-muted` | `#4F5F55` | Texte secondaire | 6,05:1 sur `bg` |
| `--wc-faint` | `#6B7A70` | Texte tertiaire | À vérifier au cas par cas |
| `--wc-line` | `#D5DDD4` | Bordures | — |
| `--wc-line-2` | `#E9EDE7` | Bordures légères | — |

### 2.2 Accents

| Token | Hex | Usage | Contraste |
|---|---|---|---|
| `--wc-navy` | `#123326` | Barre latérale, fonds profonds | `navy-ink` : 6,44:1 |
| `--wc-navy-2` | `#1B4A36` | Dégradés, hover | — |
| `--wc-navy-ink` | `#D8E6DC` | Texte sur fond forêt | 6,44:1 |
| `--wc-navy-dim` | `#9DB8A6` | Texte secondaire sur forêt | — |
| `--wc-accent` | `#1F5A3D` | Boutons, liens, actions | Blanc : 8,11:1 |
| `--wc-accent-hover` | `#17472F` | Hover | — |
| `--wc-accent-2` | `#E3F0E7` | Fonds d'accent | — |
| `--wc-accent-ink` | `#FFFFFF` | Texte sur accent | 8,11:1 |
| `--wc-mark` | `#A65E1F` | Terre, matière, mise en avant | Blanc : 4,95:1 |
| `--wc-mark-ink` | `#6F3D12` | Texte terre | 7,98:1 sur `bg` |
| `--wc-focus` | `#2E7D4F` | Focus clavier | 5,05:1 sur blanc |
| `--wc-selection` | `#DCEBE1` | Sélection | — |

### 2.3 Statuts

Les couleurs de statut restent celles de Genesis, pour la cohérence groupe :

| Statut | Base | Fond | Texte |
|---|---|---|---|
| Succès | `#1D8556` | `#DDF1E6` | `#126B43` |
| Avertissement | `#A86A12` | `#F8ECD5` | `#7A4A00` |
| Critique | `#BF3A2F` | `#F7DEDB` | `#9B2C22` |
| Information | `#0E7490` | `#DAF0F4` | `#0B5C6B` |

Ne jamais coder un statut uniquement par la couleur : ajouter un libellé et une
icône/forme.

---

## 3. Typographie

- **Sans** : DM Sans, fallback Segoe UI/Roboto/Helvetica.
- **Display** : Cormorant Garamond, fallback Georgia/serif.
- **Mono** : JetBrains Mono, fallback Consolas.

Les polices doivent être **embarquées localement** avant production. Aucun CDN,
aucune ressource externe à l'exécution. En attendant, les fallbacks système sont
utilisés.

Hiérarchie recommandée :

- H1 : 2,5–3,5 rem, 700, interligne 1,05–1,1.
- H2 : 1,75–2,25 rem, 700.
- H3 : 1,25–1,5 rem, 600.
- Corps : 1 rem, 1,6.
- Petit : 0,875 rem, 1,5.
- Micro : 0,75 rem, 1,4, majuscules pour les badges.

---

## 4. Composants

### 4.1 Boutons

- **Primaire** : fond `accent`, texte `accent-ink`, rayon 10 px.
- **Secondaire** : fond `surface`, bordure `line`, texte `ink`.
- **Terre** : fond `mark`, texte blanc, pour les actions de matière.
- **Fantôme** : texte `accent`, pas de fond.
- Focus visible : anneau `focus` 3 px.

### 4.2 Cartes

- Fond `surface`, bordure `line`, rayon 14 px, ombre légère.
- Titre `ink`, description `muted`.
- Pas de bordure colorée gratuite ; utiliser `accent-2` pour les sections
  actives.

### 4.3 Badges

- Fond `accent-2`, texte `accent`.
- Statut : fond `success-bg`/`warn-bg`/`crit-bg`, texte correspondant.
- Toujours avec un libellé.

### 4.4 Navigation

- Publique : fond `bg`, bordure `line`, liens `muted` → `accent` au hover.
- Back-office : barre latérale `navy`, texte `navy-ink`, actif `accent-2`/`navy`.
- Focus clavier visible.

---

## 5. Accessibilité

- Contraste AA minimum pour le texte courant.
- Ne pas utiliser le vert sur le vert sans contraste.
- Focus visible sur tous les éléments interactifs.
- Pas de information uniquement par couleur.
- Tailles de texte lisibles sur mobile.
- `prefers-reduced-motion` respecté si animations ajoutées.
- Aucune police/icône externe.

---

## 6. À faire / à ne pas faire

**À faire**

- Vert forêt pour l'action, terre pour la matière, bleu pour l'information.
- Fond papier recyclé, surfaces blanches, bordures douces.
- Illustrations simples, symboliques, sans photos inventées.
- Vocabulaire concret : collecter, trier, transporter, vendre, acheter.

**À ne pas faire**

- Vert néon ou dégradés « éco » artificiels.
- Feuilles/clichés partout.
- Textes gris trop clairs.
- Photos de déchets réels sans validation.
- Chiffres ou témoignages inventés.
- Promesses de recyclage sans preuve.

---

## 7. Application

| Élément | Tokens |
|---|---|
| Page publique | `bg`, `surface`, `ink`, `muted`, `accent` |
| Hero | `navy` → `accent` en dégradé, texte `navy-ink`/blanc |
| Cartes de profils | `surface`, `line`, `accent-2` |
| Statuts | `success/warn/crit/info` |
| Back-office | `navy` sidebar, `surface` contenu |
| Graphiques | `accent`, `mark`, `info`, `success`, `warn` |

---

## 8. Décisions ouvertes

- Logo définitif (aucun logo inventé pour l'instant).
- Photographies/illustrations : à valider.
- Polices embarquées : à intégrer.
- Mode sombre : non prioritaire.
- Déclinaison par profil : à étudier sans multiplier les identités.

---

## 9. Mise en œuvre technique

Les tokens sont définis dans `packages/ui/src/tokens.css` comme **déclinaison
WasteConnect** des tokens Genesis. Le fichier Genesis externe n'est pas modifié.
`apps/web/src/app/globals.css` expose les tokens à Tailwind via `@theme`.

Aucune couleur ne doit être écrite en dur dans les composants : utiliser les
classes `bg-bg`, `text-ink`, `text-muted`, `bg-accent`, `text-accent`,
`border-line`, etc.
