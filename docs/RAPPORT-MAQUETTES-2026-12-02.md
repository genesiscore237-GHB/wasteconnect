# Rapport d'observation — Maquettes WasteConnect

**Date** : 02/12/2026
**Sources** : `docs/images/` — trois planches PNG.
**Méthode** : inspection visuelle, extraction des palettes et composants, comparaison avec l'implémentation actuelle (`docs/screenshots/`, `apps/web`, `packages/ui`).
**Statut** : rapport d'écart — aucune modification de code dans ce tour.

---

## 1. Inventaire des planches

| # | Fichier | Format | Contenu |
|---|---|---|---|
| 1 | `Maquette d'application de recyclage en français-1.png` | 1312 × 1199 | 6 écrans mobiles : accueil, besoin, autour de vous, détail d'annonce, recherche de collecteur, proposition |
| 2 | `Présentation UI WasteConnect en français-2.png` | 1536 × 1024 | Landing, splash, profils, carte, détail, messagerie, dashboard desktop, opérations, profil, abonnement, paiement, succès, reporting, design system |
| 3 | `Présentation UI_UX de WasteConnect-3.png` | 1536 × 1024 | Brand/landing, splash, login, dashboard mobile, carte, publication, offres, messages, opération, profil, design system |

Les trois planches ne sont pas trois vues d'un même système : ce sont **trois directions proches mais différentes**. Il faut choisir une référence maître avant de reproduire.

---

## 2. Observation écran par écran

### 2.1 Planche 1 — parcours mobile marketplace

1. **Accueil**
   - En-tête : « Bonjour Ahmed 👋 », « Ensemble pour une ville plus propre ! », cloche avec badge.
   - Sélecteur de lieu « Biyem-Assi, Yaoundé ».
   - Bannière photo camion + « Agissons pour l'environnement / Réduisons, trions, valorisons » + CTA « Découvrir ».
   - 4 actions rapides : Demander une collecte, Vendre une matière, Trouver un acheteur, Trouver un collecteur.
   - « Activités proches » : carte annonce « Bouteilles plastiques à vendre (200 kg) », lieu, ancienneté, prix 120 FCFA/kg, favori.
   - Barre de navigation 5 onglets : Accueil, Explorer, Activités, Messages (badge), Profil.

2. **Quel est votre besoin ?**
   - Progression 1-2-3, fermeture.
   - 4 choix : Collecte, Vente de matière, Recherche d'acheteur, Recherche de collecteur, avec icônes et descriptions.
   - Catégories : Ménagers, Plastique, Carton, Métaux, Verre ; « Voir toutes ».
   - Quantité estimée : 100 kg avec stepper.
   - Localisation : Biyem-Assi, Yaoundé.
   - CTA « Continuer ».

3. **Autour de vous**
   - Onglets Besoins / Offres, recherche, filtre.
   - Cartes annonces avec photo, badge (Collecte/Vente/Achat), titre, lieu + ancienneté, prix ou « Gratuit », CTA « Voir le détail », favori.
   - Exemples : collecte de déchets ménagers (Gratuit), cartons triés (150 FCFA/kg), recherche acheteur plastique PET.
   - Barre 5 onglets.

4. **Détail d'une annonce**
   - Photo, retour, partage, favori.
   - Titre « Cartons triés disponibles », badges Vente + Vendeur vérifié.
   - 250 kg, « Prix à discuter ».
   - Lieu, détails, disponibilité, mode de retrait.
   - CTA « Faire une proposition » + « Contacter ».

5. **Trouver un collecteur**
   - Carte avec pins, recherche, localisation « Biyem-Assi ».
   - Filtres : Toutes, Particuliers, Entreprises.
   - Cartes collecteurs : photo, nom, badge vérifié, spécialité, note + avis + expérience, lieu, disponibilité, CTA « Consulter le profil ».
   - Exemples : EcoCollect Pro, Green Service, ProClean Environnement.

6. **Votre proposition**
   - Résumé de l'annonce : cartons triés, 250 kg, Biyem-Assi.
   - Type d'offre : Prix fixe / Prix négociable / Sur devis.
   - Prix proposé : 140 FCFA/kg avec stepper.
   - Transport : « À ma charge ».
   - Estimation totale : 35 000 FCFA.
   - Message optionnel, CTA « Envoyer la proposition ».

### 2.2 Planche 2 — produit complet et desktop

- **Landing** : logo feuille, « Connectons aujourd'hui pour un environnement durable », 3 bénéfices, CTA « Commencer », fond ville/nature.
- **Splash mobile** : logo, « Une solution intelligente pour gérer, échanger et valoriser les déchets », Créer un compte / Se connecter / Découvrir.
- **Choix du profil** : Particulier/Ménage, Professionnel (Entreprise), Collecteur, Transporteur, Acheteur de matières, Vendeur de matières.
- **Carte** : recherche, pins, carte « Collecte de plastiques » 3 km, 120 kg minimum, « À négocier », CTA.
- **Détail** : « Lot de bouteilles plastiques PET », 250 FCFA/kg, 500 kg, Yaoundé, description, CTA Contacter / Faire une offre.
- **Messagerie** : liste de conversations (EcoPlast SARL, Collecte Express, Recyclage Plus, Transport Pro, Green Business), recherche, onglets Tous/Non lus/Favoris.
- **Dashboard desktop** : sidebar 9 entrées, « Bonjour, Jean Dupont », 4 KPI (12 publications, 8 mises en relation, 3 opérations, 1 250 000 FCFA), courbe 30 jours, zones d'activité, bloc « Boostez votre activité ».
- **Vos opérations** : liste avec statuts (En cours, Livrée, Annulée).
- **Profil** : photo, nom, vérifié, informations, activités, abonnements, paiements, favoris, sécurité, aide.
- **Abonnement** : Gratuit 0 FCFA/mois, Pro 15 000 FCFA/mois (Populaire), Entreprise sur devis ; listes de fonctionnalités.
- **Paiement** : 15 000 FCFA, Mobile Money, Carte bancaire, « Payer maintenant ».
- **Succès** : « Félicitations ! Votre paiement a été confirmé et votre compte est activé ».
- **Reporting** : 12 500 000 FCFA transactions, 25 tonnes valorisées, 1 240 mises en relation, 92 % de réussite ; courbe et camembert.
- **Design system** : couleurs, typographie Inter, boutons, illustrations, logo.

### 2.3 Planche 3 — brand, mobile et design system

- **Brand** : logo feuille, « Connecter aujourd'hui, valoriser demain », 4 bénéfices.
- **Landing desktop** : « Ensemble pour une ville plus propre et un avenir durable », CTA Commencer / Voir la vidéo, stats 25k+ utilisateurs, 1 200+ missions, 87 % de réussite, 4 possibilités.
- **Splash** : Terre avec feuilles, « Ensemble pour une planète plus verte », Suivant.
- **Login** : Bienvenue, email/téléphone, mot de passe, Se connecter, Google/Apple, mot de passe oublié, créer un compte.
- **Dashboard mobile** : « Bonjour, Marie ! », 12 opérations, 4 actions rapides, dernières activités (collecte en cours, vente acceptée, transport en attente), barre 4 onglets.
- **Carte** : recherche de zone, pin, carte collecteur disponible 1,2 km, 4,8 (124 avis), Contacter, barre 4 onglets.
- **Publier une annonce** : Besoin/Offre, type (Collecte, Transport, Achat, Autre), catégorie, quantité, localisation, photos, Publier.
- **Offres disponibles** : filtres Proche/Prix/Catégorie, lots PET 500 kg 200 FCFA/kg, cartons 1 000 kg 150 FCFA/kg.
- **Messages** : conversation EcoPro Recyclage, bulles, confirmation de quantité.
- **Détail opération** : collecte de plastique, En cours, référence, date, timeline Confirmée/En cours/Livrée/Validée, carte, collecteur, « Voir le suivi en temps réel ».
- **Profil** : Marie Dupont, Utilisateur Premium, menu (profil, abonnements, transactions, publications, paramètres, aide, déconnexion).
- **Design system** : Vert principal `#0F9D58`, Bleu confiance `#2563EB`, Orange accent `#F97316`, Gris texte `#374151`, Gris clair `#F3F4F6`, typographie SF Pro Display, boutons, illustrations, animations, principes (Simplicité, Fluidité, Accessibilité, Impact positif).

---

## 3. Design system extrait

### 3.1 Couleurs

| Rôle | Hex | Source | Remarque |
|---|---|---|---|
| Vert principal | `#0F9D58` | Planche 3 | Contraste 3,51:1 sur blanc : **insuffisant AA pour texte/buttons** |
| Bleu confiance | `#2563EB` | Planche 3 | 5,17:1 sur blanc : OK |
| Orange accent | `#F97316` | Planche 3 | 2,80:1 sur blanc : **décoratif seulement** |
| Gris texte | `#374151` | Planche 3 | 10,31:1 : OK |
| Gris clair | `#F3F4F6` | Planche 3 | Fond |
| Blanc | `#FFFFFF` | Toutes | Cartes, surfaces |
| Vert foncé | variable | Planches 1/2 | Boutons/headers |
| Statuts | variable | Planches | Vente, Achat, Collecte, vérifié, en cours |

**Alerte accessibilité** : le vert `#0F9D58` et l'orange `#F97316` ne passent pas AA pour du texte normal ou du texte blanc sur bouton. Pour respecter l'identité tout en restant accessible, utiliser `#0B7A43` (5,41:1) ou `#0A6B3A` (6,61:1) pour l'action, et `#C2410C` (5,18:1) pour l'orange textuel.

### 3.2 Typographie

- Planche 2 : **Inter**.
- Planche 3 : **SF Pro Display**.
- Contradiction à arbitrer. SF Pro est une police Apple propriétaire, non embarquable sans licence ; Inter est open source et auto-hébergeable. Recommandation : **Inter**, avec fallback système.

### 3.3 Formes et composants

- Grands rayons de carte (16–24 px), boutons arrondis, ombres douces.
- Cartes blanches sur fond gris clair `#F3F4F6`.
- Badges colorés, chips de filtre, tabs, steppers, progress, bottom nav, sidebar desktop, KPI cards, charts.
- Iconographie linéaire/filled, illustrations feuille/Terre, photos réelles.
- Barre de navigation : 5 onglets (planches 1/2) ou 4 onglets (planche 3).
- Aucun design token n'est fourni au-delà de la palette et de la typo ; les espacements/ombres sont à reconstruire.

### 3.4 Imagerie

- Photos : camion, bouteilles, cartons, avatars, ville, déchets.
- Illustrations : logo feuille, Terre végétale, éco-illustrations.
- Provenance/licence inconnue. Impossible de les copier telles quelles sans source.

---

## 4. Cohérence entre les trois planches

| Élément | Planche 1 | Planche 2 | Planche 3 | Verdict |
|---|---|---|---|---|
| Logo | Non visible | Feuille double | Feuille double | Feuille à vectoriser ; le logo réseau actuel est différent |
| Typographie | Non explicite | Inter | SF Pro Display | **Contradiction** |
| Vert | Vert forêt | Vert green | `#0F9D58` | Proche mais pas identique |
| Bleu/Orange | Absents | Absents | `#2563EB` / `#F97316` | Planche 3 plus complète |
| Navigation mobile | 5 onglets | 5 onglets | 4 onglets | **Contradiction** |
| Accueil | Ahmed | Jean (desktop) | Marie | **Contradiction de contenu** |
| Profils | 4 besoins | 6 profils | 4 actions | **Taxonomie à unifier** |
| Abonnement | Absent | Gratuit/Pro 15 000/Entreprise | Premium | **Prix/modèle à valider** |
| Paiement | Absent | Mobile Money/Carte | Absent | À concevoir |
| Stats | Absentes | 25k/1 200/87 % + KPI | 12 opérations | **Données fictives à ne pas publier** |
| Notes/avis | Absents | 4,8 (124 avis) | 4,8 (124 avis) | À ne pas inventer |
| Login social | Absent | Absent | Google/Apple | Fournisseurs non configurés |
| Suivi temps réel | Absent | Absent | Oui | Dépend d'une intégration carto/temps réel |
| Design system | Absent | Partiel | Explicite | Planche 3 = référence |

**Conclusion** : les planches ne peuvent pas être reproduites « sans rien changer » simultanément. Il faut choisir une **référence maître** et traiter les variantes comme des options.

---

## 5. Écarts avec l'implémentation actuelle

| Élément | Existant | Maquettes |
|---|---|---|
| Direction | « Cadastre vivant » : chalk/forêt, Manrope/IBM Plex Mono, logo réseau, sections éditoriales | Vert/bleu/orange, Inter/SF Pro, logo feuille, cartes, bottom nav |
| Page publique | Présentation sobre, sans chiffres | Landing avec photos, stats, CTA, login social |
| Mobile | Aucun shell mobile | 6+ écrans, bottom nav, cartes, cartes, formulaires |
| Desktop | Back-office opérationnel | Dashboard, KPI, abonnements, reporting |
| Données | Clients, demandes, devis, RBAC | Publications, offres, messages, opérations, abonnements, paiements, avis |
| Assets | Aucun | Photos, illustrations, logo, carte |
| Design system | Tokens + composants de base | Palette, composants, illustrations, animations |
| Auth | Email/mot de passe | + Google/Apple (non configurés) |
| Paiement | Manuel/collecte | Mobile Money, carte, abonnement |
| Temps réel | Non | Suivi temps réel, carte |

La reproduction est donc **une refonte visuelle et une extension fonctionnelle**, pas un simple restylage.

---

## 6. Ce qui peut être reproduit exactement, adapté ou bloqué

### 6.1 Exactement (structure et intention)

- Hiérarchie des écrans, navigation, cartes, listes, formulaires, steppers, tabs, badges, bottom nav, sidebar desktop.
- Palette de la planche 3, à condition d'ajuster les contrastes.
- Composants : boutons, cartes d'annonce, cartes de collecteur, KPI, formulaires, timeline d'opération.
- Parcours : accueil → besoin → autour de vous → détail → proposition → messages → opération.
- Design system : tokens, composants, états.

### 6.2 Adapté (avec justification)

- **Typographie** : Inter au lieu de SF Pro (licence) ; fallback système.
- **Vert/orange** : versions accessibles `#0B7A43` / `#C2410C` pour le texte et les boutons ; `#0F9D58` / `#F97316` en décoratif.
- **Logo** : recréer une feuille vectorielle proche, sans copier un asset propriétaire.
- **Photos/illustrations** : utiliser des assets libres ou fournis, jamais copier les images de la planche.
- **Données** : jeu de démonstration explicitement marqué, ou états vides.
- **Navigation** : choisir 4 ou 5 onglets.

### 6.3 Bloqué sans décision ou sans backend

- Google/Apple login : fournisseurs OAuth à configurer.
- Mobile Money/carte : partenaires à vérifier.
- Carte et tuiles : fournisseur à choisir (Google/Mapbox/OSM).
- Suivi temps réel : GPS/positions à intégrer.
- Notes/avis : à collecter réellement.
- Abonnements/paiements : modèle commercial et backend à construire.
- Stats 25k/1 200/87 %/12,5 M : données fictives, interdites en production ;
  les trois premiers ont été retirés de la landing publique en S0.6.

---

## 7. Référence maître recommandée

Pour éviter de reproduire trois systèmes différents :

1. **Planche 3** = référence **marque et design system** (palette explicite, typographie, composants, illustrations).
2. **Planche 1** = référence **parcours mobile marketplace** (les 6 écrans les plus détaillés).
3. **Planche 2** = référence **desktop, abonnement, paiement, reporting**.

Règles de fusion proposées :

- Logo feuille de la planche 3, vectorisé.
- Typographie **Inter**.
- Palette : vert `#0F9D58` en marque, vert d'action `#0B7A43`, bleu `#2563EB`, orange `#F97316` décoratif, orange d'action `#C2410C`, texte `#374151`, fond `#F3F4F6`.
- Navigation mobile : **5 onglets** (Accueil, Explorer, Activités, Messages, Profil), car la planche 1 couvre le parcours marketplace le plus complet.
- Accueil : structure de la planche 1, contenu/démo neutre (pas « Ahmed » ni « Marie » en production).
- Desktop : sidebar de la planche 2.
- Abonnement/paiement : planche 2, avec prix à valider.

---

## 8. Plan de reproduction

### Étape A — Contrat visuel

- Figer la référence maître.
- Valider palette accessible, typographie, logo, navigation.
- Constituer les assets : logo vectoriel, photos libres, illustrations, icônes.
- Définir le jeu de démonstration (ou états vides).

### Étape B — Design system

- Tokens : couleurs, typographie, espacements, rayons, ombres, motion.
- Composants : Button, Card, Badge, Chip, Tabs, Input, Stepper, Progress, BottomNav, Sidebar, KPI, Chart, ListingCard, CollectorCard, EmptyState.
- Documentation dans `03_SPECIFICATIONS_UX_UI.md`.

### Étape C — Mobile

- Shell mobile + bottom nav.
- Accueil, besoin, autour de vous, détail, collecteur, proposition.
- Messages, opérations, profil, abonnement, paiement.
- Responsive et accessibilité.

### Étape D — Desktop

- Dashboard, sidebar, KPI, courbe, zones.
- Opérations, profil, abonnement, paiement, reporting.
- Tableaux et filtres.

### Étape E — Données et backend

- Les maquettes supposent des entités absentes : publications, offres, lots, messages, abonnements, paiements, avis, opérations.
- Il faut les D0/G0 et les migrations avant de brancher les écrans.
- Sans backend, les écrans restent des prototypes visuels explicitement marqués.

### Étape F — Audit

- Captures desktop/mobile.
- Contraste, focus, clavier, reduced motion.
- Tests sur Android réel.
- Aucun faux succès, aucune fausse donnée.

---

## 9. Décisions à prendre avant reproduction

| # | Décision | Recommandation |
|---|---|---|
| D1 | Référence maître | Planche 3 (marque) + 1 (mobile) + 2 (desktop) |
| D2 | Logo | Feuille vectorisée, source à fournir |
| D3 | Typographie | Inter (open source) |
| D4 | Palette | Garder l'identité, ajuster vert/orange pour AA |
| D5 | Navigation | 5 onglets (planche 1) |
| D6 | Données de démo | Jeu de démo séparé, marqué, jamais en production |
| D7 | Assets | Fournir les photos/illustrations ou valider des assets libres |
| D8 | Périmètre initial | Mobile 6 écrans + design system, puis desktop |
| D9 | Backend | Prototype visuel d'abord, données réelles après Sprint 0.2 |
| D10 | Abonnement/paiement | Prix et fournisseurs à valider |

---

## 10. Conclusion

Je peux reproduire **la structure, les écrans, les composants et l'intention visuelle** des trois planches de façon très fidèle.

Je ne peux pas les reproduire **à l'identique sans rien changer** pour quatre raisons objectives :

1. les trois planches se contredisent (logo, typo, navigation, profils, prix, données) ;
2. certaines polices (SF Pro) et images ne sont pas libres ou ne sont pas fournies ;
3. les données (25k utilisateurs, 1 200 missions, 87 %, 12,5 M FCFA, avis) sont fictives et ne peuvent pas être publiées ;
4. les intégrations (Google/Apple, Mobile Money, carte, temps réel) ne sont pas disponibles.

La reproduction fidèle commence par **figer la référence maître** et **fournir ou valider les assets**. Ensuite, je peux livrer le design system puis les écrans, dans l'ordre mobile → desktop → données.
