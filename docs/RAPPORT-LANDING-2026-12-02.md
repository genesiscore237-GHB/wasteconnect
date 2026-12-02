# Rapport — landing publique alignée sur la planche 3

**Date** : 02/12/2026

**Périmètre** : page publique `/`, direction validée planches 1-3

**Statut** : implémentée — à auditer

> **Audit de conformité** : voir `docs/AUDIT-CONFORMITE-S0.3-S0.4.md`. Les
> chiffres 25k+/1 200+/87 % de la planche ont été retirés de `/` le 02/12/2026
> pour respecter le D0 public-site. La landing présente désormais trois piliers
> qualitatifs, sans chiffre d’activité.

---

## 1. Référence

La landing reprend la structure de la planche 3 :

- header avec logo feuille, navigation Accueil / Solutions / À propos / Contact
  et bouton **Se connecter** ;
- hero « Ensemble pour une ville plus propre et un avenir durable » ;
- deux CTA ;
- visuel principal de collecte ;
- trois piliers qualitatifs, sans chiffres d’activité ;
- section « Une plateforme, plusieurs possibilités » avec quatre entrées ;
- section territoire / matching.

La planche 2 a fourni les compléments : étapes, profils, confiance, offres,
FAQ et logique de compte.

---

## 2. Structure livrée

| Section | Contenu |
|---|---|
| Header | Logo, nav desktop, menu mobile, Démo mobile, Se connecter |
| Hero | Titre, sous-titre, CTA, checklist, illustration, trois piliers sans chiffres |
| Solutions | Demande de collecte, Vente de matières, Recherche de prestataire, Offres de services |
| Territoire | Zones déclarées, besoin → capacité, couverture progressive |
| Comment ça marche | Publier, recevoir des propositions, suivre jusqu'à la preuve |
| À propos | Réseau territorial + vérification, modération, preuves, données |
| Pour qui | Producteurs, collecteurs, marché, partenaires |
| Offres | Ménages, organisations, collecteurs — sans tarif publié |
| FAQ | 5 questions, réponses détaillées |
| Contact | CTA vers la démo et l'espace, canal officiel explicitement à publier |
| Footer | Plateforme, à propos, contact, statuts de service |

Les quatre cartes de solutions mènent vers les parcours réels de `/app` :

- `/app/besoin?type=collecte`
- `/app/besoin?type=vente`
- `/app/collecteurs`
- `/app/explorer?tab=offres`

---

## 3. Choix et honnêteté

- **Chiffres 25k+ / 1 200+ / 87 %** : retirés de `/` pour respecter le D0
  public-site. La planche est reproduite avec trois piliers qualitatifs :
  réseau local, propositions comparables, preuves à chaque étape.
- **Aucun tarif** : les offres restent « à valider ».
- **Aucun faux canal de contact** : la section Contact indique que le canal
  officiel sera publié à l'ouverture du pilote.
- **Aucune vidéo factice** : le CTA secondaire mène à la section Solutions.
- **Visuel** : illustration vectorielle locale à la place de la photo de la
  planche, faute d'asset fourni. Aucun téléchargement externe.
- **Comptes** : « Découvrir la démo » ouvre le prototype mobile ; la
  connexion reste `/login`.
- **Textes** : landing externalisée dans `packages/i18n/fr.json` ; l’UI
  `/app` l’est aussi, les données de démonstration restent à migrer.

---

## 4. Vérifications

| Contrôle | Résultat |
|---|---|
| `pnpm lint` | vert |
| `pnpm typecheck` | vert |
| `pnpm test` | 82 tests verts / 13 fichiers |
| `pnpm build` | vert |
| Chrome headless 390 × 844 | aucun débordement horizontal |
| Chrome headless 360 × 844 | aucun débordement horizontal |
| Chrome headless 1440 × 1000 | aucun débordement horizontal |
| Menu mobile | ouverture, fermeture au clic d'un lien, à Échap et au clic extérieur |
| Ancres | Solutions, Territoire, À propos, Contact, FAQ |
| Captures | `docs/screenshots/landing-2026-12-02/` |

---

## 5. Limites

- Photo de la planche non fournie : illustration vectorielle locale.
- Aucun chiffre d'activité affiché ; les résultats du pilote restent à produire.
- Pas de formulaire de contact ni d'adresse inventée.
- Pas d'inscription réelle ; le bouton principal ouvre la démo mobile.
- La landing n'est pas encore reliée à un CMS.
- Pas de test sur appareil physique.
- Le prototype `/app` a son UI externalisée ; ses données de démonstration
  restent à migrer.

---

## 6. Fichiers

- `apps/web/src/app/page.tsx`
- `apps/web/src/components/city-bin-illustration.tsx`
- `apps/web/src/components/mobile-nav.tsx`
- `apps/web/src/components/ui/button.tsx`
- `apps/web/src/components/icons.tsx`
- `apps/web/src/app/layout.tsx`
- `docs/screenshots/landing-2026-12-02/`
