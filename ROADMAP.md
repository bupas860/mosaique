# Feuille de route de Mosaïque

Cette feuille de route décrit les grandes étapes publiques du projet. Elle ne constitue pas un calendrier contractuel.

## Socle actuel

- [x] parcours LGBTI+ jouable ;
- [x] 5 modes de jeu ;
- [x] espaces publics Personnages, Situations, Repères et Mots utiles ;
- [x] intégration Éléa par `?context=elea` ;
- [x] contrat de données d’un parcours ;
- [x] manifeste machine du parcours LGBTI+ ;
- [x] licences séparées : GPL-3.0-or-later pour le code, CC BY 4.0 pour les contenus ;
- [x] notice de transparence sur l’usage de l’IA ;
- [x] recette Chrome/Chromium headless ;
- [x] pipeline GitLab Pages préparé.

## Accompagnement pédagogique et usages scolaires

Chantier prioritaire de la prochaine version. La ressource est un support de séance, et non une séance complète ; pour les élèves, prévoir un accompagnement éducatif et un débriefing collectif. Ne pas modifier le moteur ou le corpus sans nécessité démontrée.

**01/12/2026 — première version de travail :** accueil orienté enseignants, scénario de 60 minutes intégré, guide détaillé et distinction des usages scolaires/adultes. Build, navigation, contrats UI, contexte Éléa et smoke de la version compilée (9 routes) réussis. Vérification Playwright à 320, 390, 768, 1024 et 1440 px, accès clavier au configurateur, accès au jeu et Éléa réussis ; captures mobile et ordinateur examinées. La recette historique ciblée Jouer sur le serveur source a échoué par délai dépassé à l’accueil ; ne pas assimiler les tests ciblés réussis à une recette globale. Recette Playwright du bilan sur la version compilée : 3 parties (séance générale 5 personnages / 4 situations, intersectionnalités 8 / 2, libre 9 / 8), 108 explications individuelles vérifiées contre le corpus et comparaisons par situation contrôlées. Validation pédagogique et publication encore à décider.

**04/12/2026 — enrichissement du guide et des échanges :** variantes de 30, 60 et 90 minutes, pistes collège/lycée/adultes, exercice d’écoute et de reformulation, références EMC et CPS, questions de débriefing directement dans la comparaison par situation, lecture guidée du personnage et descriptions des cinq modes simplifiées. Vision et guide harmonisés : la simulation propose des hypothèses et non un vécu réel. Compilation, contrats UI, navigation, Éléa et lint (0 erreur, 6 avertissements préexistants) réussis. Chromium : guide et préparation à 320, 390 et 1440 px, comparaison à 390 px ; trois parties de non-régression et 108 explications vérifiées. Captures ciblées examinées. Restent notamment la relecture du corpus canonique et des rétroactions, l’expérimentation pédagogique, la recette globale et la décision de publication.

**04/12/2026 — premier lot de relecture des rétroactions :** explication individuelle désormais visible sans ouvrir le panneau de détails, approfondissement conservé avec question d'échange. Audit indicatif des 533 explications / 61 situations ; relecture contextualisée de V01, N01, I01, X01 (35 explications, 26 reformulées). Sources Markdown modifiées puis données régénérées ; comparaison structurelle au point de départ : 533 décisions, 61 scènes, règles et matrices strictement inchangées. Registre détaillé conservé dans le dossier privé de recette éditoriale sur Atlas. Les 498 autres explications restent à relire ; validation humaine et revue des sources scientifiques à poursuivre. La relecture signale notamment les limites de modélisation de X01 pour Charlie et Noé, sans modifier leurs décisions.

**05/12/2026 — deuxième lot éditorial :** relecture contextualisée des 15 situations intersectionnelles restantes (X02–X16) et de I11, 129 nouvelles rétroactions reformulées selon le guide actualisé (concepts expliqués, autodétermination, distinction entre profil et hypothèses de simulation). Bilan cumulé : 20 situations, 164/533 rétroactions relues, 155 reformulées, 9 conservées ; les 128 retours intersectionnels ont été relus. Restent 369 retours des trois banques générales, puis une revue séparée des mécanismes, des définitions et des sources. Parité intégrale des 533 décisions, scènes et règles ; compilation, runtime V2 (440 parties), 212 conversions de liens et 26 essais Chromium réussis. Registre privé et historique avant/après actualisés ; neuf points d’arbitrage consignés sans changement de matrice, notamment X12 (hypothèses sensorielles de Charlie et transport/internat de Noé). Aucune validation scientifique globale ni publication.

**05/12/2026 — troisième lot éditorial et coordination :** les 108 rétroactions N02–N13 ont été reformulées. Normes ordinaires et Intersectionnalités entièrement relues ; bilan central 272/533 (263 révisées, 9 conservées), 32/61 situations. Les 261 autres retours font l’objet de propositions indépendantes sur Atlas (V02–V16 et I02–I10/I12–I16), non intégrées à ce stade. Contrôle structurel des 533 décisions et des règles inchangées ; compilation, 440 parties runtime, 212 conversions de liens et 42 essais Chromium réussis. Six points d’arbitrage supplémentaires enregistrés ; vérification documentaire et validation humaine à poursuivre.

**05/12/2026 — consolidation scientifique, lot texte seul :** 20 rétroactions corrigées sans modifier les décisions ; 20 fragments institutionnels et corrections bibliographiques harmonisés dans les sources des 10 modules historiques et de l’index. 62 essais navigateur réussis, dont chacun des 20 textes ; 440 parties runtime, 212 liens et build contrôlés. Les 12 modules historiques Comprendre ne sont plus accessibles par leurs routes publiques (redirection vers Repères) : les corrections documentaires ne constituent pas une remise en ligne. Reste la consolidation des 261 propositions V/I, les arbitrages A01–A15 (non validés), l’alignement des ressources publiques et la recette générale. Aucune fusion ni publication Forge.

**05/12/2026 — consolidation, lot 2 :** 35 propositions V02/V05/V06/V07 relues sur les biographies approfondies et les registres 05B/05C, dont 21 adaptées. V02/P07 laissé inchangé (A08). Bilan : 35/261 propositions parallèles intégrées, 226 restantes ; 55 rétroactions modifiées depuis le début de la consolidation scientifique (20 + 35). Parité 533 décisions et 61 scènes, 440 parties runtime, build et 35 essais Chromium ciblés réussis, trois captures examinées. Aucune modification du moteur ou de la matrice ; arbitrages non validés.

**05/12/2026 — consolidation, lot 3 :** 43 propositions V09/V10/V11/V14/V16 intégrées (25 adaptées), V16/P07 et P08 préservées pour A08. Total : 98 rétroactions modifiées depuis le début de la consolidation scientifique (20 + 35 + 43), 78/261 candidats V/I intégrés, 183 restants (127 non bloqués, 56 arbitrages). 533 décisions et 61 scènes inchangées, 440 parties runtime et 43 essais Chromium ciblés réussis. Aucun quiz réintroduit.

**05/12/2026 — consolidation, lot 4 :** 46 propositions I02 à I07 intégrées (39 adaptées), huit cas A10 laissés inchangés. Total : 144 rétroactions modifiées depuis le début de la consolidation scientifique (20 + 35 + 43 + 46), 124/261 candidats V/I intégrés, 137 restants (81 non bloqués, 56 arbitrages). 533 décisions et 61 scènes inchangées, 440 parties runtime, build et 46 essais Chromium ciblés réussis. Aucun quiz réintroduit.

**05/12/2026 — consolidation, lot 5 :** 67 propositions I08/I09/I10/I12–I16 intégrées (38 adaptées), cinq cas réservés. Total : 211 rétroactions modifiées depuis le début de la consolidation scientifique (20 + 35 + 43 + 46 + 67), 191/261 candidats V/I intégrés, 70 restants (14 à examiner, 56 arbitrages). 533 décisions et 61 scènes inchangées, 440 parties runtime, build et 67 essais Chromium ciblés réussis. Aucun quiz réintroduit.

**05/12/2026 — consolidation, lot 6 :** 13 propositions V03/V15 intégrées. V15/P08 réservée à A05 : portée de la rumeur. Total : 224 rétroactions modifiées depuis le début de la consolidation scientifique, 204/261 candidats V/I intégrés, 57 réservés en huit groupes. 533 décisions et 61 scènes inchangées, 440 parties runtime, build et 13 essais Chromium ciblés réussis. Suite : harmoniser les ressources publiques hors arbitrages. Aucun quiz réintroduit.

**05/12/2026 — lot 7, ressources publiques :** cinq Repères et 25 Mots utiles relus ; 35 fragments dans 19 entrées corrigés. Sources versionnées dans docs/editorial-v2/public-reference ; 198 liens différés, 25 liens internes Repères, 11 renvois préservés, 68 essais navigateur réussis. 533 décisions inchangées. Prochaine priorité : 61 fiches Situations.

**05/12/2026 — lot 8, fiches Situations :** 61 fiches rapprochées des récits, 56 fragments corrigés dans 40 fiches. Sources 139/140 versionnées ; génération contrôlée contre les banques actives. 122 essais Chromium réussis, 61 récits et 533 décisions inchangés. Suite : biographies, arbitrages et recette générale.

**05/12/2026 — lot 9, personnages :** 17 biographies et cinq présentations courtes harmonisées (33 fragments), deux rétroactions rapprochées des besoins documentés. 17 identifiants, 221 rubriques et 533 décisions inchangés. 34 essais des biographies, 442 rubriques vérifiées, deux essais de rétroactions et 440 parties runtime réussis. Registres 57–62. Suite : arbitrages et recette générale.

- [ ] Recentrer la page d’accueil sur les personnels éducatifs, distinguer préparation, exploration et accès à la simulation ; expliciter les usages scolaires accompagnés.
- [ ] Finaliser, rendre accessible depuis l’application et expérimenter le [guide pédagogique](docs/GUIDE_PEDAGOGIQUE.md) (première version de travail rédigée).
- [ ] Mettre en évidence la comparaison d’une même situation entre personnages et vérifier les explications de leurs parcours dans une séance configurée.
- [ ] Ajouter des pistes de débriefing : échanges, écoute, argumentation, empathie, comportements protecteurs et actions collectives.
- [ ] Revoir les textes et rétroactions selon le niveau scolaire, avec exemples précis, limites des interprétations et sources pertinentes ; distinguer faits documentés et hypothèses de simulation.
- [ ] Simplifier la présentation des modes et expliciter l’appropriation de la fiche du personnage avant de jouer.
- [ ] Valider le cadrage « Avant de commencer » sur la page de préparation (objectif, personnage fictif, justification des hypothèses, comparaison et échanges, confidentialité, limites du modèle). Première version intégrée le 04/12/2026 en jeu libre, séance configurée et contexte Éléa, sans écran obligatoire supplémentaire. Build et trois contrats statiques réussis ; six démarrages de partie testés dans Chromium (390 et 1440 px, trois contextes). Captures examinées. Affiner la concision et vérifier l'accessibilité du lien d'évitement sur mobile ; validation pédagogique et recette globale restantes.
- [ ] Harmoniser les intentions documentées, les consignes et les liens, sans supprimer les acquis du configurateur ni rompre les liens existants (Éléa, QR, séances sauvegardées).
- [ ] Vérifier la lisibilité et l’accessibilité sur ordinateur et mobile ; rejouer les contrôles du moteur, de navigation, de comparaison et de reprise.
- [ ] Constituer un dossier de preuves pédagogiques et comparer les usages/documentations de ressources similaires ; clarifier les critères de diffusion avant nouvelle présentation institutionnelle.
- [ ] Obtenir la validation pédagogique et la décision de publication avant fusion ou mise en ligne.

## Préparation Forge

- [ ] importer le dépôt et son historique sur la Forge des communs numériques éducatifs ;
- [ ] vérifier l’URL GitLab Pages réelle après le premier déploiement ;
- [ ] rejouer le build, la recette Chrome et les liens Éléa depuis la Forge ;
- [ ] renseigner les métadonnées du projet sur la Forge ;
- [ ] décider du rôle futur de GitHub : miroir, archive ou dépôt secondaire ;
- [ ] décider si les masters graphiques doivent être migrés vers Git LFS ;
- [ ] proposer le projet à la Ressourcerie lorsque la publication Forge est stabilisée.

## Multi-parcours

Avant d’activer un deuxième parcours :

- [ ] rendre les identifiants de personnages et situations explicitement dépendants du parcours ;
- [ ] rendre les routes capables de porter un `parcoursId` sans casser les anciennes URL ;
- [ ] adapter la sauvegarde de partie pour enregistrer le parcours ;
- [ ] créer un chargeur de données de parcours ;
- [ ] conserver le parcours LGBTI+ comme référence de compatibilité.

Parcours envisagés, sans contenu annoncé à ce stade :

- handicap et validisme ;
- égalité filles-garçons et sexisme ;
- racisme.

## Principe de progression

Un nouveau parcours ne doit pas être présenté comme disponible avant d’avoir son corpus, ses médias, ses contrôles de qualité et sa validation pédagogique.

- 05/12/2026 : retrait des deux quiz publics à la demande du responsable éditorial ; anciens liens redirigés vers les galeries.
