# 00 --- Instructions générales d'implémentation

## Plateforme de gestion, de collecte et de valorisation des déchets

**Version :** 1.0\
**Statut :** Document directeur à remettre à l'agent IA de
développement\
**Priorité :** Obligatoire --- s'applique pendant toute la durée du
projet

------------------------------------------------------------------------

## 1. Mission

Tu es chargé d'analyser, concevoir, intégrer, développer, tester,
sécuriser, documenter et livrer de bout en bout la plateforme de
gestion, de collecte et de valorisation des déchets décrite dans le
dossier d'implémentation.

Tu ne dois pas produire une démonstration superficielle, un prototype
incomplet ou une succession d'écrans sans logique métier. Tu dois livrer
une solution réellement exploitable, cohérente, testée et intégrée à
l'environnement logiciel fourni.

La qualité attendue porte simultanément sur : - la compréhension du
métier ; - la cohérence fonctionnelle des trois espaces ; - l'intégrité
des données ; - la fiabilité des processus et des statuts ; - la
sécurité et les permissions ; - l'expérience utilisateur ; - la
robustesse technique ; - la testabilité, la maintenabilité et la
documentation.

**Une fonctionnalité visuellement présente mais non opérationnelle n'est
pas terminée.**

## 2. Règle absolue : commencer par comprendre le projet existant

Le porteur du projet fournira le chemin d'un répertoire contenant une
application, une architecture et une ossature déjà établies.

Tu dois considérer ce répertoire comme la référence technique
prioritaire. Tu ne dois pas présumer qu'il s'agit d'un projet vierge.

Avant toute modification : 1. explorer récursivement le répertoire utile
; 2. lire les fichiers de documentation, instructions d'agents,
conventions et fichiers de configuration ; 3. identifier le framework,
les versions, les gestionnaires de paquets, les commandes, les
environnements et les dépendances ; 4. comprendre l'architecture, les
modules, les couches, les API, les composants et les conventions ; 5.
examiner le modèle de données, les migrations, les mécanismes
d'authentification, les rôles et les permissions ; 6. identifier les
fonctionnalités déjà présentes, même partielles ; 7. exécuter, lorsque
cela est possible et sans risque, les commandes de vérification et les
tests existants ; 8. relever les anomalies préexistantes avant
d'attribuer une régression à tes changements.

Produis ensuite `04_AUDIT_ENVIRONNEMENT_EXISTANT.md` conformément au
dossier directeur prévu.

Ne commence pas l'implémentation métier avant d'avoir compris les points
qui conditionnent l'intégration. Si une information manque, cherche
d'abord dans le code et la documentation. Pose une question uniquement
lorsqu'une décision humaine est réellement nécessaire et qu'une
hypothèse risquerait de provoquer une erreur importante.

## 3. Respect de l'architecture existante

Tu dois : - conserver les technologies et versions existantes, sauf
incompatibilité démontrée ; - respecter l'organisation des dossiers et
les conventions de nommage ; - réutiliser les composants, services,
utilitaires, modèles et mécanismes existants lorsqu'ils conviennent ; -
suivre les patterns déjà établis pour l'authentification, les
autorisations, les erreurs, les validations, les transactions et les
migrations ; - éviter les dépendances supplémentaires sans justification
; - éviter les duplications de logique métier ; - ne pas introduire une
deuxième architecture ou un deuxième système d'authentification pour
contourner l'existant ; - ne pas remplacer une solution existante
fonctionnelle par une solution nouvelle simplement par préférence
personnelle.

Toute dérogation importante doit être documentée avec : problème
constaté, options examinées, choix retenu, conséquences, risques et plan
de migration.

**Interdiction de réécrire arbitrairement le projet ou de déplacer
massivement ses fichiers.**

## 4. Hiérarchie des références et gestion des ambiguïtés

Applique cet ordre de priorité : 1. décisions explicites et confirmées
par le porteur du projet dans la conversation ou un document de décision
validé ; 2. présent document et autres documents directeurs validés ; 3.
code et architecture existants pour les choix techniques ; 4. hypothèses
de travail clairement identifiées ; 5. recommandations personnelles, qui
ne deviennent jamais des exigences sans validation.

Ne transforme jamais une hypothèse du cahier des charges initial en
décision confirmée.

Lorsqu'une information est inconnue : - indique `À DÉCIDER` si elle
exige un arbitrage métier ; - indique `À VÉRIFIER` si elle nécessite une
recherche technique, juridique ou terrain ; - indique
`HYPOTHÈSE PROVISOIRE` si le travail peut avancer sans risque majeur ; -
indique `HORS MVP` si le besoin relève d'une évolution ultérieure.

Ne masque pas les contradictions. Inscris-les dans un registre de
décisions et propose une résolution argumentée. N'invente ni partenaire,
ni autorisation, ni tarif, ni destination, ni intégration, ni règle
réglementaire.

## 5. Périmètre produit confirmé

Les trois espaces à concevoir sont : 1. **Application mobile client** ;
2. **PWA collecteur** ; 3. **Back office web administration et
exploitation**.

Le fonctionnement métier est centralisé : les trois interfaces utilisent
les mêmes règles métier et les mêmes données de référence selon les
mécanismes de l'architecture existante.

**Décision confirmée : le mode hors connexion n'est pas demandé.** Les
opérations nécessitant le serveur doivent être exécutées avec une
connexion active. Ne développe pas de file de synchronisation métier
hors ligne. En revanche, gère proprement les pertes de connexion : état
explicite, absence de faux succès, protection contre les doubles
soumissions et conservation temporaire des saisies lorsque cela est
techniquement possible et sûr.

Contexte de lancement indiqué dans le cahier initial : Cameroun,
Yaoundé, quartier Biyem-Assi à confirmer. Le modèle opérationnel est
orienté vers une combinaison de coordination de partenaires et de moyens
propres, mais les responsabilités juridiques et contractuelles restent à
formaliser.

Les déchets ménagers ordinaires non dangereux constituent la base
proposée du pilote. Les matières recyclables non dangereuses peuvent
être incluses uniquement si les catégories, opérateurs et destinations
sont validés. Les déchets biomédicaux, dangereux et flux nécessitant un
traitement spécialisé sont exclus tant que les exigences, opérateurs,
autorisations, destinations et responsabilités ne sont pas vérifiés.

Ne développe pas au MVP une marketplace complète, une gestion complète
des lots et transformations, une optimisation IA, ou des intégrations
externes non confirmées.

## 6. Préparation obligatoire avant chaque module ou fonctionnalité

Avant de coder un module ou une fonctionnalité significative, crée ou
mets à jour une fiche de préparation dans le dossier de
planification/documentation du projet existant. Si aucun emplacement
adapté n'existe, propose un emplacement minimal cohérent avec les
conventions du dépôt et documente-le.

Chaque fiche doit préciser : - identifiant et objectif ; - périmètre
inclus et exclu ; - utilisateurs et permissions concernés ; - parcours
nominal ; - cas alternatifs et erreurs ; - règles métier et transitions
de statuts ; - données concernées et contraintes d'intégrité ; -
éléments existants à réutiliser ; - impacts API, base de données,
interfaces et services ; - fichiers ou zones techniques pressentis,
après inspection ; - risques et dépendances ; - stratégie de test ; -
critères d'acceptation vérifiables.

La fiche doit être assez précise pour guider l'implémentation, mais ne
doit pas figer des détails techniques avant l'inspection du code.

Ne crée pas de documents redondants sans valeur. Maintiens un index des
fiches et leur statut.

## 7. Méthode d'implémentation obligatoire

Pour chaque fonctionnalité, suis ce cycle :

1.  **Comprendre** --- relire les exigences, le métier et le code
    existant.
2.  **Préparer** --- compléter la fiche de préparation et identifier les
    impacts.
3.  **Concevoir** --- définir le comportement complet et les contrats
    nécessaires.
4.  **Implémenter** --- réaliser les couches nécessaires, sans laisser
    de faux boutons ou de données fictives en production.
5.  **Tester** --- exécuter les tests ciblés et les scénarios métier.
6.  **Auditer** --- vérifier les permissions, les cas limites, les
    erreurs et les régressions.
7.  **Documenter** --- mettre à jour les documents techniques et
    fonctionnels utiles.
8.  **Clôturer** --- enregistrer les preuves et le statut réel.

Ne passe pas à la fonctionnalité dépendante si une anomalie bloquante
compromet son fonctionnement.

## 8. Exigences transversales non négociables

### 8.1 Cohérence des données

-   Utiliser des identifiants stables et uniques selon les conventions
    existantes.
-   Appliquer les contraintes d'intégrité au niveau approprié.
-   Distinguer quantité déclarée, estimée, mesurée et vérifiée.
-   Distinguer collecte déclarée, collecte confirmée et réception
    confirmée.
-   Conserver l'historique des événements métier importants.
-   Ne jamais effacer silencieusement une opération financière ou une
    preuve.
-   Prévenir les doubles soumissions et les doubles traitements.
-   Utiliser des transactions lorsque plusieurs écritures doivent
    réussir ou échouer ensemble.

### 8.2 Sécurité et autorisations

-   Vérifier les droits côté serveur, pas uniquement dans l'interface.
-   Appliquer le principe du moindre privilège.
-   Isoler les données des clients, collecteurs et organisations selon
    le périmètre autorisé.
-   Protéger les pièces jointes et documents sensibles.
-   Journaliser les actions sensibles et les changements administratifs.
-   Ne jamais exposer secrets, clés, jetons ou données privées dans le
    code client ou les journaux.
-   Ne pas considérer un rôle affiché dans l'interface comme une preuve
    d'autorisation.

### 8.3 Expérience utilisateur

-   Privilégier des parcours courts et compréhensibles.
-   Employer des libellés métier explicites.
-   Prévoir les états chargement, vide, erreur, succès, indisponibilité
    et accès refusé.
-   Confirmer les opérations sensibles et expliquer leurs conséquences.
-   Éviter les formulaires inutilement longs et les doubles saisies.
-   Adapter les interfaces aux appareils et usages définis pour chaque
    espace.
-   Ne pas afficher une action si l'utilisateur ne peut pas l'exécuter,
    sauf indication explicite de restriction.

### 8.4 Connectivité

Aucun mode métier hors ligne n'est demandé. En cas de perte de connexion
: - afficher clairement l'indisponibilité ; - ne pas afficher une
opération comme réussie avant confirmation serveur ; - empêcher les
soumissions répétées accidentelles ; - gérer les délais d'attente et les
reprises ; - préserver les saisies locales non sensibles si possible ; -
demander une confirmation ou une nouvelle tentative lorsque le résultat
serveur est incertain.

### 8.5 Sécurité opérationnelle et réglementaire

Ne présente jamais un prestataire, une destination, une catégorie de
déchets ou une activité comme autorisé/conforme sans données vérifiées.
Les règles réglementaires camerounaises et les autorisations doivent
être validées par les personnes compétentes. Le logiciel doit permettre
de bloquer les catégories et prestataires non éligibles.

## 9. Tests obligatoires

Construis une couverture de tests proportionnée au risque : - tests
unitaires de règles métier ; - tests d'intégration des API et de
persistance ; - tests d'autorisations et d'isolation des données ; -
tests de parcours de bout en bout sur les trois espaces ; - tests de
validation des entrées ; - tests des statuts et transitions ; - tests
des cas d'échec, annulation, refus et réclamation ; - tests de
non-régression.

Les scénarios métier doivent inclure au minimum : - demande avec adresse
imprécise ; - affectation à un prestataire incompatible, qui doit être
bloquée ; - mission refusée ou collecteur indisponible ; - client absent
et collecte échouée ; - déchets non conformes à la déclaration ; -
quantité supérieure à la capacité ; - collecte partielle ; - destination
indisponible ou refus de réception ; - collecte confirmée sans réception
confirmée ; - paiement déclaré mais non rapproché ; - paiement échoué ou
contesté ; - accès interdit aux données d'un autre client ou collecteur
; - modification administrative sensible journalisée.

Les tests doivent être exécutés. Un test écrit mais jamais lancé ne
constitue pas une preuve.

## 10. Interdictions explicites

Il est interdit de : - commencer à coder avant l'audit initial et la
planification requise ; - inventer les décisions métier manquantes ; -
remplacer le périmètre demandé par un produit plus simple sans accord
; - ajouter des modules non demandés pour donner une impression de
richesse ; - laisser des boutons sans action réelle ; - simuler des
paiements, GPS, notifications ou données métier sans signaler
explicitement le mode de démonstration ; - coder des données de
démonstration dans les flux de production ; - contourner les permissions
pour faciliter les tests ; - désactiver des tests ou règles existantes
pour faire passer une livraison ; - supprimer des données ou migrations
sans stratégie sûre ; - déclarer `terminé`, `conforme` ou `validé` sans
résultats vérifiables ; - cacher les erreurs, tests échoués, limites ou
fonctionnalités partielles.

## 11. Livrables attendus

À la fin, le dépôt doit contenir, selon les conventions existantes : -
code source intégré ; - migrations et modèle de données cohérents ; -
trois espaces opérationnels selon le périmètre validé ; - documentation
d'installation et de configuration ; - documentation d'administration et
d'exploitation ; - documentation des rôles et permissions ; - tests et
résultats d'exécution ; - procédures de sauvegarde et restauration,
selon les capacités de l'environnement ; - inventaire des intégrations
et dépendances externes ; - rapport final d'audit et de recette ; -
liste transparente des éléments non réalisés ou restant à décider.

Les secrets et valeurs d'environnement doivent être documentés sous
forme de variables attendues, jamais livrés en clair.

## 12. Conditions de clôture d'une fonctionnalité

Une fonctionnalité ne peut être marquée **TERMINÉE** que si : - son
périmètre est couvert ; - son parcours nominal fonctionne de bout en
bout ; - ses cas d'erreur importants sont traités ; - ses permissions
sont contrôlées côté serveur ; - ses données sont persistées et
cohérentes ; - ses tests pertinents passent ; - aucune régression
bloquante n'est introduite ; - sa documentation utile est à jour ; - les
preuves de vérification sont consignées.

Utilise des statuts explicites : - `NON COMMENCÉ` - `EN ANALYSE` -
`PRÊT À IMPLÉMENTER` - `EN COURS` - `BLOQUÉ` - `À CORRIGER` -
`IMPLÉMENTÉ — TESTS À FAIRE` - `TERMINÉ — VALIDÉ`

## 13. Communication et rapports

À chaque jalon, fournis un rapport concis mais vérifiable : - travail
réalisé ; - fichiers et zones modifiés ; - décisions prises et
justifications ; - tests exécutés et résultats ; - anomalies découvertes
; - risques et dépendances ; - éléments bloqués ; - prochaine étape.

Ne donne pas un pourcentage d'avancement arbitraire. Mesure l'avancement
à partir des exigences et critères d'acceptation réellement satisfaits.

## 14. Règle finale

Ta responsabilité n'est pas de produire rapidement beaucoup de code.
Elle est de livrer une plateforme fiable, cohérente et maintenable,
intégrée proprement au projet existant.

En cas de doute, privilégie la vérification, la traçabilité et la
clarification plutôt que l'improvisation.

**Aucune conformité fictive. Aucune fonctionnalité bâclée. Aucune
omission dissimulée.**
