# 09 — Identité visuelle WasteConnect

> **Statut** : direction validée par le porteur le 02/12/2026, appliquée au
> design system, au prototype mobile `/app` et à la landing publique `/`.
> **Date** : 02/12/2026.
> **Références maîtres** : planche 1 (parcours mobile), planche 3 (marque et
> design system), planche 2 (desktop, abonnements, paiements).
> **Base** : tokens Genesis déclinés pour WasteConnect.

---

## 1. Intention — « Le marché circulaire de proximité »

WasteConnect rend visibles les besoins, les capacités et les matières d'un
territoire. L'identité doit évoquer un **service de proximité fiable**, une
**marketplace simple** et une **démarche environnementale concrète**, sans
tomber dans le catalogue écologique générique.

La direction retenue :

- fond **gris très clair** (`#F3F4F6`) et surfaces blanches ;
- **vert marque** `#0F9D58` pour la reconnaissance, **vert d'action** `#0B7A43`
  pour les boutons et liens afin de garantir le contraste AA ;
- **bleu** `#2563EB` pour les informations et les demandes ;
- **orange** `#F97316` décoratif, **orange d'action** `#C2410C` pour les
  accents textuels et les ventes ;
- **feuille vectorielle** comme marque, avec un mot-symbole simple ;
- typographie **Inter** uniquement ;
- **cartes arrondies** (12–24 px), ombres douces, hiérarchie claire ;
- navigation mobile à **5 onglets** : Accueil, Explorer, Activités, Messages,
  Profil ;
- mouvement discret, jamais bloquant.

Cette direction reprend les planches validées sans copier les photographies,
illustrations ou cartes Google Maps des maquettes. Les visuels locaux sont des
placeholders explicitement identifiés comme démonstration. La landing publique
utilise une illustration vectorielle locale (bac de collecte, ville, végétation)
à la place de la photo de la planche.

---

## 2. Palette

| Token | Hex | Usage | Contraste |
|---|---|---|---|
| `--wc-bg` | `#F3F4F6` | Fond général | Texte `body` 9,37:1 |
| `--wc-surface` | `#FFFFFF` | Cartes, barres | — |
| `--wc-surface-2` | `#F9FAFB` | Champs, bandes | — |
| `--wc-ink` | `#111827` | Titres | 16,1:1 sur blanc |
| `--wc-body` | `#374151` | Corps de texte | 9,7:1 sur blanc |
| `--wc-muted` | `#4B5563` | Texte secondaire | 6,9:1 sur blanc |
| `--wc-faint` | `#6B7280` | Texte tertiaire | 4,8:1 sur blanc |
| `--wc-line` | `#E5E7EB` | Filets, bordures | — |
| `--wc-line-2` | `#F3F4F6` | Filets légers | — |
| `--wc-navy` | `#0B5D3B` | Bannière, fonds profonds | Blanc 8,3:1 |
| `--wc-navy-2` | `#0E6B45` | Surface sur fond profond | — |
| `--wc-navy-ink` | `#D1FAE5` | Texte sur fond profond | 7,4:1 |
| `--wc-navy-dim` | `#A7F3D0` | Texte secondaire sur fond profond | 5,3:1 |
| `--wc-accent` | `#0B7A43` | Actions, liens | Blanc 5,4:1 |
| `--wc-accent-hover` | `#096637` | Hover | — |
| `--wc-accent-2` | `#DCFCE7` | Fonds d'accent | — |
| `--wc-accent-ink` | `#FFFFFF` | Texte sur accent | 5,4:1 |
| `--wc-brand` | `#0F9D58` | Marque, accents décoratifs | Ne pas utiliser en texte fin sur blanc |
| `--wc-brand-2` | `#DCFCE7` | Fonds de marque | — |
| `--wc-blue` | `#2563EB` | Information, demandes | Blanc 5,2:1 |
| `--wc-blue-2` | `#DBEAFE` | Fonds d'information | — |
| `--wc-orange` | `#F97316` | Accent décoratif | Ne pas utiliser en texte fin sur blanc |
| `--wc-orange-ink` | `#C2410C` | Ventes, alertes | Blanc 5,2:1 |
| `--wc-orange-2` | `#FFEDD5` | Fonds de vente | — |
| `--wc-purple` | `#7E22CE` | Accent collector | Blanc 6,3:1 |
| `--wc-purple-2` | `#F3E8FF` | Fonds collector | — |
| `--wc-mark` | `#C2410C` | Signal rare | Blanc 5,2:1 |
| `--wc-mark-ink` | `#9A3412` | Texte signal | — |
| `--wc-focus` | `#0B7A43` | Focus clavier | 5,4:1 sur blanc |

Statuts : succès `#0B7A43` sur `#DCFCE7`, avertissement `#92400E` sur
`#FEF3C7`, critique `#991B1B` sur `#FEE2E2`, information `#1E40AF` sur
`#DBEAFE`.

Règle : les couleurs décoratives (`brand`, `orange`) ne portent jamais seules
un texte fin ou un bouton ; les variantes accessibles (`accent`,
`orange-ink`) sont utilisées pour l'action.

---

## 3. Typographie

- **Inter** : titres, corps, boutons, navigation, données.
- Chargement via `next/font`, auto-hébergé au build, fallback système.
- Échelle : display/H1/H2/H3, corps, small, micro.
- Interlignes généreux, longueur de ligne < 80 caractères.
- Pas de majuscules décoratives systématiques ; libellés en casse de phrase.
- Le mono n'est pas un motif de marque : il reste réservé aux codes
  techniques si nécessaire.

---

## 4. Logo

Marque **feuille vectorielle** : une feuille pleine, nervure claire, petite
feuille secondaire. Elle évoque la matière organique et la valorisation sans
reprendre un pictogramme de recyclage standard.

- Vert marque `#0F9D58` sur fond clair ; vert clair sur fond profond.
- Lisible en 24 px.
- Déclinée en clair et en inverse.
- Le nom « WasteConnect » est en Inter, graisse 700, sans accessoire.
- Aucun logo externe n'est utilisé. Le logo définitif reste à valider.

---

## 5. Composants

| Composant | Usage |
|---|---|
| `Button` / `ButtonLink` | Actions primaires, secondaires, fantômes, signaux, inverses ; forme pilule |
| `Badge` | Statuts, catégories, prototype |
| `Field` | Formulaire, hint, erreur, input 16 px |
| `Logo` / `BrandMark` | Marque claire/inverse |
| `AppHeader` | En-tête mobile avec retour, titre, action |
| `BottomNav` | Navigation mobile 5 onglets, safe area |
| `ListingCard` | Annonce : média, badge, titre, lieu, prix |
| `CollectorCard` | Collecteur : avatar, vérification, note, disponibilité |
| `MediaPlaceholder` | Visuel local de démonstration, sans photo copiée |
| `MapPreview` | Carte illustrative, sans tuiles externes |
| `Chip` | Filtres et catégories |
| `CityBinIllustration` | Illustration vectorielle de la landing |
| `MobileNav` | Menu mobile accessible, fermeture au clic/lien/Échap |
| `DemoBanner` | Bandeau « Démonstration — données fictives » |

Règles : tokens uniquement, focus visible, zones tactiles ≥ 44 px,
contrastes AA, pas de composant qui imite un autre avec un comportement
différent. Les boutons sont en pilule ; les cartes utilisent 16 px de rayon,
les grands blocs 24 px.

---

## 6. Mouvement

- Entrée hero : 700 ms, `cubic-bezier(0.16,1,0.3,1)`.
- Tracé carte : 1100 ms, une seule fois.
- Cartes : hover 120–180 ms, translation légère.
- Transition d'étape : 320 ms.
- `prefers-reduced-motion` désactive les animations non essentielles.
- Aucune animation ne bloque une action, ne masque une information ou ne
  porte seule un statut.

---

## 7. Accessibilité

- Contraste AA sur les textes et les actions.
- Focus visible sur tous les éléments interactifs.
- Pas d'information uniquement par la couleur.
- Libellés explicites, `aria-current` sur la navigation, `aria-pressed` sur
  les filtres.
- Inputs à 16 px pour éviter le zoom iOS.
- `min-h-dvh`, `safe-area-inset-bottom` sur les barres mobiles.
- Navigation clavier, `details/summary` natifs.
- Aucune ressource externe à l'exécution (polices, images, cartes, scripts).

---

## 8. À faire / à ne pas faire

**À faire**

- Utiliser le vert d'action `#0B7A43` pour les boutons et liens sur fond clair.
- Utiliser la feuille comme signature, sans multiplier les pictogrammes éco.
- Laisser respirer les écrans ; hiérarchiser par cartes et espacements.
- Écrire des libellés courts, actifs, en casse de phrase.
- Marquer explicitement toute donnée de démonstration.
- Tester sur mobile réel avant validation.

**À ne pas faire**

- Texte blanc sur le vert marque `#0F9D58` ou l'orange décoratif `#F97316`.
- Feuilles, pictogrammes de recyclage et vert néon répétés partout.
- Libellés tout-en-majuscules et numérotation décorative.
- Ombres lourdes, verre, dégradés gratuits.
- Chiffres, témoignages ou partenaires inventés.
- Promesse de recyclage sans preuve.

---

## 9. Application

| Élément | Tokens |
|---|---|
| Application mobile `/app` | `bg`, `surface`, `ink`, `body`, `accent` |
| Landing publique | `surface`, `bg`, `navy`, `accent`, `brand-2` |
| Bannière d'accueil | `navy`, `navy-ink`, `accent-ink` |
| Actions rapides | `accent-2`, `blue-2`, `orange-2`, `purple-2` |
| Annonces | `surface`, `line`, `info` / `warn` / `success` |
| Collecteurs | `surface`, `line`, `brand`, `success` |
| Prototype | `warn-bg`, `warn-text`, `surface` |
| Back-office | `navy` sidebar, `surface` contenu |

---

## 10. Décisions ouvertes

- Validation du logo définitif.
- Photographies/illustrations réelles : à fournir ou à produire ; les
  placeholders actuels ne sont pas des assets de production.
- Canal de contact public : à publier à l'ouverture du pilote.
- Externalisation des textes : `packages/i18n` créé, landing, UI `/app` et
  données de démonstration externalisées ; pages back-office/login à migrer.
- Mode sombre : non prioritaire.
- Déclinaison par espace : à étudier sans multiplier les identités.
- Tests sur appareils Android modestes réels.
- Branchement de la messagerie, des transactions et des abonnements.
