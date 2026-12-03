# Rapport — prototype mobile WasteConnect

**Date** : 02/12/2026

**Périmètre** : design system validé + parcours mobile de la planche 1

**Statut** : prototype de démonstration, à auditer — **aucun module CDC déclaré terminé**

**Accès local** : `/app` (serveur de production local sur le port 3100)

> **Audit de conformité** : voir `docs/AUDIT-CONFORMITE-S0.3-S0.4.md`. Le
> prototype possède désormais un D0/G0 dédié
> (`docs/modules/app-mobile/`), mais il reste un **prototype marketplace**
> distinct du flux client CDC §8.

---

## 1. Référence retenue

- **Planche 3** : marque, design system, navigation et ton général.
- **Planche 1** : parcours mobile marketplace en 6 écrans.
- **Planche 2** : compléments desktop, messagerie, opérations, profil.

Les contradictions des planches ont été tranchées dans
`docs/RAPPORT-MAQUETTES-2026-12-02.md` : 5 onglets, Inter, palette accessible,
feuille vectorielle, contenu de démonstration neutre.

---

## 2. Ce qui est livré

### 2.1 Design system

- Tokens validés dans `packages/ui/src/tokens.css` :
  - vert marque `#0F9D58` ;
  - vert d'action accessible `#0B7A43` ;
  - bleu `#2563EB` ;
  - orange décoratif `#F97316` / orange d'action `#C2410C` ;
  - texte `#374151`, fond `#F3F4F6` ;
  - rayons 8/12/16/24 px, ombres douces, focus AA.
- **Inter** chargée via `next/font` ; plus de Manrope ni d'IBM Plex Mono comme
  polices de marque.
- Logo **feuille vectorielle** dans `apps/web/src/components/ui/logo.tsx`.
- Boutons pilule, badges, champs, cartes, icônes SVG locales.
- Aucune ressource externe à l'exécution.

### 2.2 Écrans mobiles

| Écran | Route | Capture |
|---|---|---|
| Accueil | `/app` | `home.png` |
| Quel est votre besoin ? | `/app/besoin` | `besoin.png` |
| Autour de vous — besoins | `/app/explorer` | `explorer.png` |
| Autour de vous — offres | `/app/explorer?tab=offres` | `explorer-offres.png` |
| Détail de l'annonce | `/app/annonces/cartons-tries` | `detail.png` |
| Trouver un collecteur | `/app/collecteurs` | `collecteurs.png` |
| Votre proposition | `/app/annonces/cartons-tries/proposition` | `proposition.png` |

Écrans complémentaires pour la navigation à 5 onglets :

| Écran | Route | Capture |
|---|---|---|
| Activités | `/app/activites` | `activites.png` |
| Messages | `/app/messages` | `messages.png` |
| Profil | `/app/profil` | `profil.png` |

Captures : `docs/screenshots/mobile-2026-12-02/`.

### 2.3 Navigation et shell

- Shell mobile max. 430 px, centré sur desktop, fond gris, carte blanche.
- Bandeau permanent **« Démonstration — données fictives »**.
- Bottom nav 5 onglets : Accueil, Explorer, Activités, Messages, Profil.
- `aria-current`, safe-area, `min-h-dvh`, focus visible.
- Pages `noindex` via le layout `/app`.

### 2.4 Données et interactions

Toutes les données sont fictives et locales dans `apps/web/src/lib/demo.ts` :

- Ahmed, Biyem-Assi ;
- annonces bouteilles 200 kg / 120 FCFA/kg, cartons 250 kg, PET, collecte,
  déchets verts, ferraille ;
- collecteurs EcoCollect Pro, Green Service, ProClean Environnement ;
- conversations et opérations de démonstration.

Interactions vérifiées :

- présélection `?type=vente` du formulaire de besoin ;
- feedback explicite « Prototype — demande non envoyée » après **Continuer** ;
- recherche et filtre des annonces (filtre « Collecte » → 2 résultats) ;
- recherche et filtre des collecteurs (« Particuliers » → ProClean) ;
- recherche dans les messages ;
- proposition : prix 140 FCFA/kg, estimation 35 000 FCFA, feedback
  « Prototype — proposition non envoyée » après envoi ;
- partage/favori sur le détail (partage natif ou copie du lien) ;
- navigation basse et retours.

Aucun serveur n'est contacté pour ces parcours. Aucun paiement, message,
abonnement ou compte réel n'est créé.

---

## 3. Vérifications exécutées

| Commande | Résultat |
|---|---|
| `pnpm lint` | vert |
| `pnpm typecheck` | vert (7 tâches) |
| `pnpm test` | 82 tests verts / 13 fichiers |
| `pnpm build` | vert, 13 routes générées |
| Audit Chrome headless + CDP | 390 × 844 pour les écrans mobiles ; 1440 × 1000 pour le shell desktop |
| Interactions CDP | 6 contrôles verts, aucune erreur console |
| Captures | `docs/screenshots/mobile-2026-12-02/` |

Captures complémentaires :

- `besoin-submitted.png` : feedback après **Continuer** ;
- `explorer-filtre-collecte.png` : filtre actif ;
- `collecteurs-particuliers.png` : filtre collecteurs ;
- `proposition-success.png` : feedback de proposition ;
- `app-desktop.png` : shell centré sur desktop.

---

## 4. Limites explicites

1. **Photos et illustrations** : les photos des maquettes ne sont pas fournies
   et ne doivent pas être copiées. Les cartes utilisent des dégradés et icônes
   SVG locaux, clairement identifiés comme démonstration.
2. **Carte** : `MapPreview` est une carte illustrative SVG, sans Google Maps,
   Mapbox ni tuiles externes.
3. **Messagerie** : la liste est affichée, mais l'ouverture d'une conversation
   et l'envoi ne sont pas branchés.
4. **Demandes et propositions** : les CTA produisent un feedback de prototype,
   pas une écriture backend.
5. **Collecteurs** : le CTA « Contacter » mène à la messagerie de démonstration ;
   il n'existe pas encore de fiche collecteur détaillée.
6. **Landing publique** : la page `/` a été migrée vers la direction validée
   le 02/12/2026. Elle reste à auditer avec les assets définitifs
   (`docs/RAPPORT-LANDING-2026-12-02.md`).
7. **Desktop / tablette** : le shell mobile est centré sur desktop ; les écrans
   desktop de la planche 2 (dashboard, abonnements, paiements, reporting) ne
   sont pas implémentés.
8. **Tests matériels** : audit via Chrome headless/CDP uniquement ; pas de test
   sur Android réel.
9. **I18n** : l’UI et les données de démonstration sont externalisées dans
   `packages/i18n` ; les pages back-office/login restent à migrer.

---

## 5. Prochaines étapes proposées

1. Fournir/valider les photos et illustrations définitives, puis remplacer les
   placeholders.
2. Brancher la messagerie et les parcours demande/proposition sur le backend,
   avec guards et statuts réels.
3. Ajouter une fiche collecteur et les écrans desktop de la planche 2.
4. Brancher un canal de contact public et l'inscription réelle.
5. Tester sur mobile réel et vérifier les performances.

---

## 6. Statut projet

- `PROGRESS.md` : lignes **S0-07** à **S0-10** en `IMPLÉMENTÉ — À AUDITER`.
- `CHANGELOG.md` : entrées **S0.3**, **S0.4**, **S0.5** et **S0.6**.
- `docs/09-IDENTITE-VISUELLE.md` : direction validée et limites.
- D0/G0 : `docs/modules/app-mobile/`.
- Aucun module métier CDC n'est passé à `FAIT`.
