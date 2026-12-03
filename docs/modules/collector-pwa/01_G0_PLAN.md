# G0 — Plan technique PWA collecteur

**Module** : PWA collecteur  
**Date** : 03/12/2026  
**Statut** : **VALIDÉ — GO porteur du 03/12/2026**  
**D0** : `docs/modules/collector-pwa/00_D0_CADRAGE.md`

## 1. Décisions

- Route `/espace-collecteur`.
- Router tRPC `collectorApp` (pas `collector`, collision de nom).
- `collectorProcedure` dérive `collectorId` depuis `collectors.user_id`, vérifie
  le tenant et le statut actif.
- Un collecteur ne voit que ses missions.
- Acceptation/refus et progression contrôlés côté serveur.
- Preuves photo et réception différées (M-FILES/M06).
- UI mobile 4 onglets internes : Missions, En cours, Terminées, Profil.

## 2. API

| Procédure | Permission | Règle |
|---|---|---|
| `collectorApp.me` | session + liaison collecteur | profil collecteur |
| `collectorApp.missions.listMine` | `missions.read` | `collector_id = session` |
| `collectorApp.missions.byId` | `missions.read` | ownership mission |
| `collectorApp.missions.respond` | `missions.execute` | assigned/waiting_response → accepted/refused |
| `collectorApp.missions.transition` | `missions.execute` | transitions autorisées, ownership |

## 3. Statuts

- Mission affectée : `assigned` / `waiting_response`.
- Acceptation : `accepted`.
- Refus : `refused` avec motif.
- Progression : `en_route`, `on_site`, `collecting`, `collected`,
  `partially_done`, `failed`, `to_verify`, `validated`.
- Aucune collecte/réception déclarée sans preuve ou module dédié ; la PWA
  affiche uniquement les transitions disponibles.

## 4. UI

- `/espace-collecteur` : tableau de bord/liste.
- `/espace-collecteur/missions/[id]` : détail, actions.
- `/espace-collecteur/profil` : collecteur, zones, catégories, capacité.
- Navigation mobile, 44 px, focus, labels, états.
- i18n `fr.collectorApp`.

## 5. Tests

- Contrats : décision mission, transition.
- Intégration : ownership A→B, acceptation, refus, transitions, refus client.
- UI : build/typecheck + E2E navigateur à ajouter.
- CI : `check-collector-app` dans `modules:check`.

## 6. Hors périmètre

- Upload preuves, photos, signature.
- Réception destination.
- Rémunération, tournées, calcul de portefeuille.
- Notifications externes et mode hors connexion.
