# Configurateur enseignant — suivi de la recette du 29 novembre 2026

Branche de travail : dev-configurateur. Prévisualisation privée de développement.
Ce document est un carnet de suivi de la recette, pas une validation du moteur ni une autorisation de publier.

## Acquis à conserver
- Présentation des 45 situations générales en trois colonnes par famille, validée visuellement par l'utilisateur.
- Galerie intersectionnelle distincte (16 situations, 8 personnages), sans mélange implicite avec la galerie générale.
- Sélection indépendante de la consultation des fiches ; clic sur le titre pour déplier illustration, texte et explication.
- Étape personnages : portraits, caractéristiques publiques et descriptions dépliables.
- Guide de démarrage et entrée enseignant sur l'accueil.
- Récapitulatif, repères pédagogiques, lien élève, QR code local, projection, téléchargement PNG.
- Lien élève : choix d'un personnage parmi ceux proposés avant de commencer ; comportement accepté.
- Séance de 4 situations : échelle de 0 à 4, comportement accepté.

## Backlog ordonné
### P0 — MOTEUR : recette technique réussie, essai utilisateur réussi
Capture de recette : situation 3/4, Mehdi incarné, Sofia et Noé, tous à 0/4 ; situation affichée N02 « Le formulaire Père — Mère ». L'utilisateur indique que personne n'avance malgré la progression de la partie. Les quatre identifiants et les deux réponses antérieures ne sont pas établis. La capture seule ne prouve pas une erreur de calcul.
- Reproduire avec un lien configuré, comparer à la matrice canonique et aux réponses réellement données.
- Tester les mouvements attendus de chaque personnage : personnage incarné selon le choix du joueur ; autres personnages selon la décision proposée.
- Contrôler la création du jeu configuré, les positions après chaque réponse, la reprise de partie, le redémarrage, le bilan et la parité avec le jeu libre ; vérifier aussi l'affichage des marqueurs qui se chevauchent à zéro.
- Tester les cas 1, 2, 4, 10, 20 et maximum de situations, les deux galeries, les choix avance/reste, et des cas mixtes avec résultats non nuls prévus.
- Ne pas modifier les règles éditoriales pour forcer artificiellement des mouvements. Corriger la cause réelle si un défaut est reproduit.

**Résultat du 29 novembre :** la reproduction V01, I01, N02, N01 avec Mehdi, Sofia et Noé confirme que les deux premiers tours peuvent légitimement laisser tout le monde à zéro. Les positions finales de cette reproduction sont 2, 1, 1. Les identifiants et réponses de la partie initiale restent inconnus.
Deux défauts reproduits et corrigés : double translation verticale des portraits (16 à 20 px trop haut), et réutilisation d'un snapshot obsolète après rechargement puis changement de personnage (erreur Snapshot de partie invalide). Animation horizontale et message explicite sur le nombre de personnages qui avancent ajoutés.
Tests navigateur sur la prévisualisation privée compilée : 9 parties (général 1, 2, 4, 10, 20, 45 ; intersectionnalités 4 et 16 ; libre 10 avec 9 personnages), 396 positions cumulées contrôlées, exactitude des décisions et des marqueurs, reprise après rechargement et changement de personnage, sans erreur JavaScript. Parité moteur et compilation réussies. Aucune modification du corpus ni des règles de calcul. Test reproductible : scripts/game-ui/configured-movement-browser.test.mjs. Les cas personnalisés utilisent trois personnages par galerie ; ce n'est pas un test exhaustif de toutes les combinaisons. Reste à vérifier visuellement avec l'utilisateur, en particulier sa séance initiale si le lien est encore disponible.

**Retour de recette du 29 novembre :** nouvel essai réussi (« Ça a bien fonctionné »). Le bilan final est accessible ; les autres personnages sont représentés par des initiales et non leurs portraits. Validation utilisateur des déplacements, sans prétendre à une recette exhaustive.

### P1 — BILAN FINAL INTERACTIF : réalisé, recette technique réussie
- Afficher les portraits de tous les personnages sur la marche finale, y compris les marqueurs d'interprétation proposée (exemple Sofia et Noé).
- Permettre l'ouverture des profils par clic sur le portrait ou le prénom : caractéristiques publiques, description de référence, portrait.
- Étudier un récapitulatif individuel dépliable pour chaque personnage : ordre des situations jouées, avance/reste, position cumulée et explication propre à ce personnage issue du feedback canonique.
- Pour le personnage incarné, distinguer les réponses de l'élève et l'interprétation proposée ; pour les autres, ne pas inventer de réponses d'élève, ne montrer que leur parcours proposé.
- P2 : comparaison de parcours de plusieurs personnages, sans classement ni note.
- Appliquer au jeu libre et aux séances personnalisées, dans les deux galeries ; tester sur ordinateur et mobile. Garder le bilan lisible et les détails facultatifs. Ne pas modifier le moteur ou le corpus pour cette amélioration.
- Statut : portraits, profils et parcours individuels réalisés dans la prévisualisation privée. Les marqueurs en pointillés montrent l’interprétation proposée ; le personnage incarné conserve aussi son marqueur de réponses. Clic sur prénom ou portrait pour ouvrir le profil, puis parcours dépliable et explications par situation. Les autres personnages n’ont pas de réponses d’élève fictives. Les textes proviennent des feedbacks canoniques propres à chaque personnage. Aucun changement de la matrice ou du moteur.
- Recette du 29 novembre : compilation réussie ; 3 parties Chromium (personnalisée générale avec Jade/Sofia/Inès/Mehdi/Noé, intersectionnalités sur mobile avec 8 personnages, jeu libre avec 9 personnages), tous les 17 portraits chargés, 126 explications comparées au corpus, positions cumulées et distinction des réponses contrôlées, aucun débordement horizontal ni erreur JS. Captures examinées. Script : scripts/game-ui/summary-portraits-browser.test.mjs. Comparaison côte à côte des parcours détaillés non réalisée ; les positions restent comparables sur la marche et les profils s’ouvrent individuellement.

### P1 — RÉCAPITULATIF : recette technique et utilisateur réussies
Vérifier que les situations et personnages choisis sont consultables depuis le récapitulatif (clic sur titre/prénom, contenu correspondant), que les repères pédagogiques sont cohérents et que les liens de retour à la sélection conservent les choix. Ne pas présumer que les détails sont déjà disponibles à cet endroit.

### P1 — LIENS : recette technique et utilisateur réussies
Le lien enseignant de modification existe déjà (config encodée), dans un panneau replié. Le rendre visible et clairement distinct du lien élève ; tester copie, réouverture, édition, génération d'une nouvelle configuration sans modifier l'ancienne séance. Ce lien n'est pas une authentification ni une permission serveur.

**29 novembre :** récapitulatif enseignant interactif livré dans la prévisualisation privée. Les titres déplient les illustrations, le texte, la question, le mécanisme et les éventuels points de vigilance ; les portraits et prénoms déplient la description publique. Les boutons Modifier les situations / Modifier les personnages conservent les choix. Lien enseignant visible sans ouvrir de panneau, avec explication sur la conservation et le fait que chaque nouvelle configuration produit ses propres liens. Tests Chromium : galerie générale (1360 × 820) et intersectionnalités (390 × 844), consultation des fiches, génération QR, retour aux choix, réouverture depuis le lien enseignant, ajout d'une situation et distinction des anciens/nouveaux liens : réussis. Compilation réussie. Validation utilisateur obtenue le 29 novembre (« Tout vérifié, tout fonctionne comme tu dis ») ; aucun déploiement public.

### P2 — NOMMER / RETROUVER LES SÉANCES : réalisé, recette technique réussie
Étudier un nom de séance libre, réutilisable dans le récapitulatif et lors de la reprise. Étudier un historique local facultatif (nom, date, sélection, lien de reprise), avec modification, duplication, suppression et export/import si pertinent. Le lien enseignant doit rester utilisable indépendamment de l'historique local. Pas de compte imposé ni de collecte de données d'élèves. Décisions d'ergonomie et format de stockage à valider.

**29 novembre — réalisation et recette autonome :** nom facultatif (80 caractères), champ à l’étape 3, historique local repliable en haut du configurateur. Enregistrement explicite des séances nommées, réouverture dans un nouvel onglet, mise à jour, copie indépendante, retrait avec confirmation. Les données restent dans le stockage local du navigateur ; le nom est transporté dans le lien enseignant seulement, pour une reprise indépendante du navigateur. Les anciens liens v1 restent lisibles ; les liens élèves ne changent pas en cas de simple renommage. Un identifiant local permet de distinguer deux copies identiques, et une vérification de révision protège contre l’écrasement d’une modification réalisée dans un autre onglet. Le lien portable ne dépend pas de cet identifiant.
Tests Chromium isolés : anciens liens, nom Unicode, conservation après rechargement, reprise dans un autre navigateur sans historique, QR code, modification, duplication, retrait annulé puis confirmé, refus d’un écrasement obsolète, général et intersectionnalités, ordinateur et mobile. Compilation réussie ; captures examinées et largeur du champ corrigée sur mobile. Test réutilisable : scripts/game-ui/teacher-history-browser.test.mjs. Export/import non réalisé (le lien enseignant portable suffit pour une reprise individuelle ; export groupé à envisager si utile). Pas de synchronisation entre appareils, pas de compte, pas de publication publique.

### P2 — LIENS PLUS COURTS : réalisé, recette technique réussie
Étudier l'encodage compact versionné, compatible avec les anciens liens, sans perdre les choix ni leur ordre. Mesurer le gain pour petite et grande séance, vérifier QR code et liens sur La Forge statique. Un identifiant très court partagé entre appareils peut nécessiter un stockage serveur ; ne pas choisir un service tiers ou introduire de backend sans validation.

**29 novembre — réalisation :** format compact de transport v2 (préfixe 2_, tables d’identifiants figées, ordre conservé, UTF-8 pour le titre enseignant, contrôle CRC-16 contre les erreurs de copie). Le modèle métier reste v1 et le lecteur accepte les anciens liens JSON/Base64URL ainsi que l'ancien historique local. Aucun serveur, raccourcisseur externe ni collecte de données. Le contrôle CRC n'est pas une signature de sécurité. Les codes élèves restent sans titre. Tables figées : ne pas réordonner ou réaffecter les identifiants ; versionner tout format futur incompatible.
Mesures (code seul, avec tous les personnages) : général 4 situations 151 → 26 caractères, 10 situations 199 → 34, 45 situations 479 → 81 ; intersectionnalités 16 situations 263 → 41. URL complète de test pour les deux maxima : 141 et 101 caractères. Le nom de séance peut augmenter le lien enseignant.
Recette : 212 allers-retours sur les cinq modes, ancien/nouveau format, ordre, Unicode et liens altérés ; compilation réussie ; Chromium avec 45 situations/9 personnages puis 16/8 sur mobile : décodage réel du QR, copie presse-papiers, projection, téléchargement, réouverture enseignant, démarrage jeu, reprise et refus d'un lien tronqué. Historique complet et ancien enregistrement local testés. Captures examinées. Scripts : scripts/check-teacher-links.mjs et scripts/game-ui/compact-links-browser.test.mjs. Le contrôle unitaire est ajouté à la chaîne de compilation. Prévisualisation privée uniquement : publication La Forge et recette globale restantes.

### Règle de recette autonome
Le développement inclut d’abord la recette technique et fonctionnelle dans Chromium dans la prévisualisation privée, y compris les interactions, le contrôle des résultats, les captures d'écran examinées et les corrections des anomalies. Utiliser une session de test isolée, sans toucher à la session personnelle de l'utilisateur. Ne pas demander de refaire des tests automatisables déjà réussis. Solliciter l'utilisateur seulement pour les arbitrages pédagogiques/ergonomiques, une appréciation visuelle subjective ou les manipulations impossibles à réaliser directement ; expliquer précisément le motif. Une autorisation de son onglet n'est pas nécessaire pour les tests autonomes dans la prévisualisation privée.

## Méthode de recette
Traiter les points un par un, P0 d'abord. Reproduire, corriger si nécessaire, tester dans la prévisualisation privée, faire valider visuellement, puis consigner et synchroniser sur GitHub dev-configurateur. Ne pas toucher à main ni à La Forge. Les améliorations d'interface de ce jour sont encore locales ; publication non effectuée.

## Ordre de reprise convenu
Une seule conversation de développement à la fois sur cette copie de travail, afin d'éviter les modifications concurrentes. Priorités restantes : recette globale ; synchronisation GitHub sur dev-configurateur uniquement ; préparer ensuite la publication La Forge pour validation. Comparaison détaillée simultanée de plusieurs personnages : option P2, à arbitrer. Les décisions de priorisation ultérieures de l'utilisateur priment. Ne pas publier sur main/La Forge sans validation.

## Recette générale — état avant sauvegarde GitHub
- Compilation, lint, contrôles des frontières de données et de bundles, contrats UI, contexte Éléa, navigation publique, adressage public, parité moteur, sélection et runtime réussis après adaptation des assertions historiques aux séances personnalisées.
- Les 17 descriptions de personnages sont identiques dans les résumés publics et les biographies complètes : le bilan utilise les résumés pour préserver l’isolation du corpus.
- Recette fonctionnelle : 396 positions, 126 explications, 212 conversions, historique et QR validés. Smoke de la version compilée : 9 routes, 7 ressources. Recette historique : 121 routes contrôlées ; l’exécution intégrale reste non validée (assertion de navigation Maj+Tab dans le banc CDP). Test ciblé Playwright sur mobile 320 px : Tab, Maj+Tab, Échap et retour du focus réussis ; en-tête corrigé, accueil et préparation sans débordement.
- Six vérifications éditoriales non exécutables sans les sources externes mosaique-import (situations, personnages, repères, mots utiles, deux quiz). Le corpus et les illustrations canoniques n’ont pas été modifiés.
- Sauvegarder sur dev-configurateur seulement, sans déclencher le déploiement public. Avant publication, finaliser la recette historique et les contrôles éditoriaux ou documenter explicitement leur statut, puis vérifier le build statique et les routes sur l’hébergement cible.

## Recette générale — complément de sécurisation
- Sauvegarde initiale : commit 5f99373, synchronisé avec le poste de développement.
- Mise à jour Vite 8.1.3 → 8.4.0 : audit npm à zéro vulnérabilité, compilation et neuf contrôles (lint, frontières des bundles, contrats UI, contexte Éléa, parité moteur, version compilée, liens compacts, historique, portraits et parcours) réussis.
- Sources éditoriales requises récupérées depuis le dépôt documentaire privé, hors du dépôt public ; 14 empreintes Git vérifiées. Les six contrôles auparavant bloqués (Situations, Personnages, Repères, Mots utiles et deux quiz) sont réussis. Aucun corpus canonique modifié.
- Recette clavier historique isolée réussie après mise à jour de Vite. La validation intégrale de la recette historique reste distincte.
- Avant publication : vérifier la recette intégrale, établir la correspondance avec la branche et le pipeline Forge actifs, préparer le retour arrière, puis obtenir la validation explicite de la publication. Ne pas fusionner main ni déclencher Pages prématurément.

## Retouche de l’accueil — espace enseignant
- Le bouton de jeu bleu reste au centre de la zone d’introduction. Un encadré pourpre « Espace enseignant — Préparer une séance » est séparé, en haut à droite sur ordinateur, avec explication courte et lien unique cliquable.
- Sur téléphone, l’encadré est placé avant l’illustration, après le bouton de jeu ; largeur réduite sur tablette pour éviter tout chevauchement.
- Compilation réussie et recette Chromium à 320, 390, 768, 1024 et 1440 px : absence de chevauchement et de débordement horizontal, accès au configurateur au clavier et aucune erreur JavaScript. Captures ordinateur/téléphone examinées. Aucune modification du moteur.

## Accueil — correction après retour visuel
- Encadré flottant retiré ; accès « Préparer une séance » dans la navigation commune, en pourpre sur fond rose pâle, séparé par un filet. Les quatre entrées générales sont bleues.
- État actif, survol, clavier et menu mobile conservés ; navigation générale toujours masquée en contexte Éléa et séance élève.
- Compilation, contrôles navigation et Éléa, lint (0 erreur, 6 avertissements préexistants), et tests Chromium à 320, 390, 768, 1024 et 1440 px réussis. Capture bureau examinée.

## Lisibilité des caractéristiques des personnages
- Caractéristiques courtes en petites étiquettes rectangulaires à coins arrondis ; phrases longues (> 32 caractères) en texte courant, sans fond ni bordure. Contenus canoniques inchangés.
- Cartes de préparation : portrait, nom et âge en tête ; caractéristiques et sélection sur une zone plus large sous le portrait. Profil sélectionné : protection contre les débordements.
- Reconstruction Atlas réussie. Test Chromium de la séance intersectionnelle Alex/Charlie/Lou : 1440, 1024, 768, 390 et 320 px ; absence de débordement, descriptions intactes, lancement de la partie fonctionnel.

## Clarification des positions cumulées
- Pour chaque situation du bilan : « Avance d’un pas » ou « Reste sur place », puis « Position cumulée : N pas ».
- Total final sur le nombre de situations ; distinction explicite entre réponses du joueur et interprétation proposée pour le personnage incarné.
- Formulation expliquée dans le récapitulatif ; moteur et corpus inchangés.
- Compilation OK ; tests navigateur découverte personnalisée, intersectionnalités personnalisées et découverte libre OK (126 explications vérifiées).

## Bilan — comprendre les parcours
- Débriefing unifié sous la marche : consultation par personnage (portraits, profil, positions cumulées, situation intégrale illustrée, explication) et par situation (scène unique, comparaison des personnages).
- Les portraits et prénoms de la marche finale conduisent directement au personnage correspondant dans le débriefing ; pas de grand panneau dans la marche.
- Réponses du joueur uniquement pour le personnage incarné. Corpus, moteur et illustrations inchangés.
- Compilation et contrat UI OK ; lint 0 erreur, 6 avertissements préexistants. Tests Chromium : découverte personnalisée, intersectionnalités et découverte libre ; 126 explications, textes, images, positions et comparaison vérifiés.

## Durée de la partie et séparation des bilans
- Mode Découverte : huit situations (2 V, 3 N, 3 I), deux protections, 3 à 5 obstacles, contraintes et ordre conservés. Autres modes libres à dix ; séances personnalisées inchangées.
- Bilan personnel par défaut et analyse approfondie facultative, avec retour explicite au bilan.
- Recette : 440 parties générées, compilation, contrats UI, frontières des bundles et trois parcours Chromium réussis ; 108 explications contrôlées. Simulation de reprise à dix, fin à dix puis rejeu à huit réussie. Recette historique intégrale non relancée.

## Accompagnement pédagogique — complément du 4 décembre
- Guide enrichi : classe entière (30 min), groupes (60 min), adultes (90 min), adaptations collège/lycée, activité CPS d’écoute, reformulation et action. Repères EMC/EVARS/CPS accessibles sur l’accueil hors Éléa.
- Comparaison par situation : questions de discussion sur les différences, les autres interprétations et les soutiens possibles. Préparation : lecture guidée du personnage. Cinq descriptions de modes simplifiées. Aucun identifiant, corpus, mécanisme ou format de sauvegarde modifié.
- Build, contrats UI, navigation, Éléa et lint réussis (6 avertissements connus). Chromium : guide et préparation à 320/390/1440 px, débriefing CPS à 390 px ; trois parties complètes de comparaison, 108 explications inchangées vérifiées. Captures dans le dossier privé de recette du 04/12 sur Atlas. Le premier lancement avec un autre Playwright a échoué faute de binaire correspondant ; reprise avec le Playwright du dispositif de prévisualisation réussie.
- Reste à expérimenter les scénarios avec des professionnels, relire les contenus canoniques et les rétroactions, achever la recette intégrale. Pas de validation pédagogique implicite.

## Rétroactions et corpus — premier lot du 4 décembre
- Explication individuelle visible immédiatement après la comparaison des lectures ; approfondissement facultatif et questions d'échange conservés. Aucun changement de décision ni du stockage.
- 61 scènes / 533 retours inventoriés ; lecture des 17 profils et de 35 retours (V01, N01, I01, X01), 26 reformulés dans les sources Markdown, 9 conservés. Import V2 réussi ; comparaison structurelle des quatre banques, 533 décisions identiques. Le registre privé contient l'avant/après et les indices de tri non validants.
- Recette : compilation, contrats UI, Éléa, parité UI/moteur, runtime V2 (440 parties) réussis. Contrat textuel des descriptions de modes mis à jour pour refléter le lot précédent. Chromium : huit parties configurées à 320/390/1440 px, explication visible avant ouverture des détails, reprise après rechargement, comparaison concordante/différente, accès au bilan. Captures ciblées examinées.
- Reste : 498 rétroactions, mécanismes et définitions, sources scientifiques, revue humaine, recette globale et comparaison Forge. Le statut de X01 (Charlie/Noé) doit être discuté : le modèle isole une interaction précise et ne représente pas tous les obstacles possibles.

## Rétroactions et corpus — deuxième lot du 5 décembre
- Relecture individualisée de X02 à X16 et I11 ; 129 nouveaux textes révisés dans les sources Markdown, puis import V2. Registre cumulatif vérifié contre les 533 explications et décisions canoniques : 164 relues (155 révisées, 9 conservées), 369 à relire. Banque Intersectionnalités : 128/128.
- Concepts sociologiques conservés et expliqués, autodétermination et distinction entre identité, contexte établi et hypothèse. Neuf points d’arbitrage documentés séparément sur Atlas, sans modification de matrice. Sources scientifiques et mécanismes à contrôler ultérieurement.
- Parité structurelle : 61 scènes, 533 décisions et règles inchangées. Build, runtime V2 (440 parties), parité UI/moteur et 212 conversions de liens réussis. Script de recette des rétroactions étendu : 26 essais réussis dont toutes les nouvelles scènes ; lectures concordantes et différentes, détails, reprise, bilan, absence de débordement à 320/390/1440 px. Trois captures examinées.
- Restent la relecture des 369 retours généraux, la revue scientifique, l’expérimentation et la recette globale. Aucune fusion main ni publication Forge.

## Troisième lot éditorial — Normes ordinaires, 5 décembre
- 108 rétroactions N02–N13 révisées dans la source Markdown et importées. Bilan central 272/533, dont 263 reformulées et 9 conservées ; 32 situations relues. Parité intégrale des 533 décisions et 61 scènes.
- Build, 440 parties runtime, 212 conversions de liens, parité UI/moteur et 42 essais Chromium réussis ; trois captures examinées. Six arbitrages supplémentaires consignés sans changement de décision.
- Coordination : 135 propositions V avec identifiants, décisions et textes de départ contrôlés ; 126 textes I présents en trois lots bruts (registre avant/après attendu). Aucun de ces textes n’est intégré à ce stade. Le chantier scientifique dispose de registres de 61 situations, 174 références, 68 entrées de glossaire et 42 concepts ; vérifications documentaires à poursuivre.

## Consolidation scientifique — premier lot texte seul, 5 décembre
- 20 rétroactions corrigées après rapprochement 05B/05C, 20 fragments institutionnels et harmonisation bibliographique 05A (S001, S023, S034, S043, S045, S046, S047, S060, S152, S162). Concepts conservés, réserves documentaires explicitées ; aucune validation externe.
- Parité des 61 scènes, 533 décisions et règles; 164 références historiques publiques dans les données générées, 68 notions et 12 modules conservés. Les anciennes routes Comprendre redirigent vers Repères; les modifications des sources historiques ne sont pas une restauration de ces routes.
- 440 parties runtime, 212 conversions de liens, parité UI/moteur, contrats UI, Éléa, build et 62 essais Chromium réussis (dont 20 nouvelles rétroactions). Lint : 6 avertissements préexistants, 0 erreur.
- Registre de consolidation post-lot sur Atlas, 261 candidats V/I non intégrés ; décisions A01–A15 et expertises non validées. Aucun changement de moteur, aucune publication.

## Consolidation — deuxième lot texte seul, 5 décembre
- 35 propositions V02/V05/V06/V07 intégrées après rapprochement des registres, 21 adaptées. V02/P07 demeure bloqué par A08. V06/P07 distingue l'élève dont la parole est contestée de Camille et préserve autodétermination et liens amicaux.
- Contrôles : 61 scènes, 533 décisions et règles inchangées ; runtime 440 parties, parité UI/moteur, build, 35 essais Chromium ciblés réussis ; trois captures examinées. Le script possède désormais 97 cas, dont 62 passés sur le lot 1 et 35 sur le lot 2.
- Décompte de déplacement : il inclut le choix du joueur et ne représente pas uniquement l'interprétation de référence ; clarification future à examiner. Aucun changement du moteur. 226 candidats V/I à consolider. Registre central post-lot et journal avant/après sauvegardés.

## 5 décembre — retrait des quiz publics
- Décision explicite du responsable : suppression des quiz Personnages et Situations (16 questions), composants, données générées, styles dédiés et commandes de génération. Sources et historique antérieurs conservés dans les archives et Git; pas de suppression des fiches ou des illustrations.
- Les deux anciennes routes redirigent vers les galeries correspondantes, y compris en contexte Éléa. Aucun changement de moteur, 533 décisions et 61 situations inchangées. Manifeste, tests, README et documentation de développement alignés.
- Contrôles : 440 parties runtime, parité UI/moteur, navigation, Éléa, frontières de données et de bundle (12 chunks, aucun quiz), contrats, contenus publics, build, 12 essais Playwright (320/390/1440, public/Éléa, rechargement), smoke dist Chrome réussis. Lint 6 avertissements préexistants, 0 erreur. La recette sur Vite dev échoue au démarrage : erreur React $RefreshSig$ is not defined observée aussi sur accueil; ne pas considérer la recette source complète comme réussie.
- Reste la consolidation éditoriale des 226 propositions V/I, dont 56 dépendantes d'arbitrages. Aucune publication Forge.

## Consolidation — troisième lot texte seul, 5 décembre
- 43 propositions V09/V10/V11/V14/V16 intégrées, dont 25 adaptations. Distinction intervention protectrice / effet éventuel, confidentialité / circulation, stéréotype / autodétermination. V16/P07 et P08 bloquées par A08.
- 533 décisions, 61 scènes, règles inchangées ; 440 parties runtime, parité UI/moteur, navigation, Éléa, contrats UI, build, 43 essais Chromium ciblés réussis ; trois captures examinées. 140 cas passés sur les trois versions successives, pas de réexécution intégrale sur le dernier commit.
- 78/261 candidats V/I intégrés ; 183 restants (110 à relire, 17 à adapter, 56 bloqués). Priorité effets invisibles. Quiz publics supprimés, aucune réintroduction. Registres centraux 32–35. Aucune publication ou validation externe.

## Consolidation — quatrième lot texte seul, 5 décembre
- 46 propositions I02–I07 intégrées, dont 39 adaptées. Huit cas A10 restent bloqués. Distinction statistiques et identification, neutralité et respect, diversité corporelle et identité, relations documentées et autodétermination, corpus principalement associé à la souffrance. Aucun changement de scénario, aucune décision modifiée.
- 533 décisions et 61 scènes inchangées ; 440 parties runtime, build, parité UI/moteur, navigation, Éléa, contrats UI et 46 essais Chromium ciblés réussis ; trois captures examinées. 186 cas passés sur quatre versions successives, non rejoués intégralement sur le dernier commit.
- 124/261 candidats V/I intégrés ; 137 restants (72 à relire, 9 à adapter, 56 bloqués). Priorité I08–I16, puis examen V03/V15. Registres centraux 36–39. Aucun quiz, aucune publication ni validation externe.

## Consolidation — cinquième lot texte seul, 5 décembre
- 67 propositions I08/I09/I10/I12–I16 intégrées, dont 38 adaptées. Cinq nouveaux cas réservés : I08/P03, I09/P03, I10/P08, I13/P09, I16/P03. Aucun changement de scénario, aucune décision modifiée. Les treize candidats I restants dépendent des arbitrages.
- 533 décisions et 61 scènes inchangées ; 440 parties runtime, build, parité UI/moteur, navigation, Éléa, contrats UI et 67 essais Chromium ciblés réussis ; trois captures examinées. 253 cas passés sur cinq versions successives, non rejoués intégralement sur le dernier commit.
- 191/261 candidats V/I intégrés ; 70 restants (8 à relire, 6 à adapter, 56 bloqués). Examiner les dépendances des 14 candidats V03/V15 avant intégration. Registres centraux 40–44. Aucun quiz, aucune publication ni validation externe.

## Consolidation — sixième lot texte seul, 5 décembre
- 13 propositions V03/V15 intégrées ; V15/P08 réservée à A05 (caractéristiques sexuées/données médicales non explicitement comprises dans la rumeur). 204/261 candidats V/I intégrés, 57 réservés en huit groupes ; registre 47. Ne pas confondre ces 57 clés avec tous les arbitrages transversaux.
- 533 décisions, 61 scènes, règles inchangées ; 440 parties runtime, build, parité UI/moteur, navigation, Éléa, contrats UI et 13 essais Chromium ciblés réussis ; deux captures examinées. 266 cas réussis sur six versions successives, non rejoués intégralement sur le dernier commit.
- Suite hors arbitrage : Repères et Mots utiles, puis fiches Situations. Aucun quiz, aucune publication ni validation externe.

## Consolidation — lot 7, ressources publiques, 5 décembre
- 35 fragments dans cinq Repères et 14 Mots utiles ; 30 entrées relues, onze conservées. Durée Découverte, autodétermination, confidentialité, discriminations directes/indirectes, classification OMS et protection distinguées. Sources éditoriales versionnées, archive d'import intacte.
- Reproductibilité, navigation, Éléa, UI, 440 parties runtime, parité, build, 68 essais navigateur réussis. 533 décisions et 61 scènes inchangées. 57 candidats V/I réservés. Aucun quiz ni publication, aucune validation scientifique externe. Registre central 50–52. Suite : fiches Situations.

## Consolidation — lot 8, fiches Situations, 5 décembre
- 61 fiches contrôlées, 56 fragments corrigés dans 40 fiches et 21 conservées au premier passage. Récit, rôle, illustrations, textes alternatifs, mots associés et renvois préservés. Sources 139/140 versionnées, générateur fondé sur les banques actives. Registres centraux 53–56.
- Reproductibilité, navigation, Éléa, runtime 440 parties, parité UI/moteur, build et 122 essais Chromium (61 fiches à deux largeurs) réussis. Trois captures examinées. 533 décisions inchangées, 57 candidats réservés. Aucun quiz ni publication, aucune validation scientifique externe. Suite : biographies, arbitrages, recette et dossier DGESCO.

## Consolidation — lot 9, personnages, 5 décembre
- 17 biographies harmonisées (33 fragments, cinq présentations courtes modifiées), deux rétroactions X01/XP03 et X12/XP04 corrigées sur la base de 046. Aucun changement de récit, décision, portrait, identifiant, attribut opératoire ou volet formateur. 226 rétroactions modifiées au cumul, 57 candidats V/I réservés inchangés.
- Génération Personnages et Mots et parcours, contrôles publics, navigation, Éléa, 440 parties runtime, parité UI/moteur, build, 34 essais biographiques à deux largeurs et 442 rubriques, deux essais rétroactions réussis. Trois captures examinées ; lien d’évitement en superposition sur une capture longue à vérifier.
- Registres 57–62. Contrôle ciblé, non nouvelle relecture exhaustive des biographies. N03/P07 et V15/P07 restent à arbitrer. Aucun quiz ni publication, aucune validation scientifique externe.

## 5 décembre — A01 validé par le responsable
Option 3 : obstacle lié au mécanisme étudié, commun ou différencié ; avancer ne signifie pas absence de toute difficulté. Guide, préparation, question, aide, débriefing et Repères alignés. Registre central 63–64. A02–A15 restent soumis à arbitrage explicite ; aucune modification des 533 décisions, du moteur ni des règles. Contrats UI, navigation, Éléa, 440 parties runtime, parité UI/moteur, génération publique et build réussis.

## 5 décembre — A02 validé par le responsable
V12 : intrusion directe commune aux neuf personnages. Cinq décisions avance → reste (P02/P05/P06/P07/P09), neuf rétroactions individualisées. Les scènes sans avance collective doivent rester ponctuelles ; pas de nouveau quota fixé. 1142 lots communs valides au lieu de 1123 (0/1/2/3 cartes uniformément reste : 80/446/481/135). Constantes de contrôle de sélection recalculées, règles et récits inchangés. Comparaison des 533 décisions, 440 parties runtime, sélection, fiches publiques, contrats UI, build et neuf essais Chromium réussis. A03–A15 encore réservés. Registres 65–67.

## 5 décembre — A03 validé par le responsable
V13 devient une scène directe : la confidence du personnage est transmise à sa famille malgré sa demande. Neuf restent, cinq décisions modifiées. Distinction outing (information vraie jusque-là inconnue), confidentialité et confiance ; aucune généralisation juridique ni présomption de transmission médicale pour Lou. Seule V13 modifiée, fiche publique et compatibilité synchronisées. 1150 lots communs valides, de quatre à huit situations différenciées et deux protections fixes par lot. Règles inchangées ; références numériques de sélection actualisées. 440 parties runtime, sélection, contrats UI, build, neuf essais individuels réussis. Registres 68–70. A04–A15 réservés.

## 5 décembre — A04 validé par le responsable
N03/P07 : avance → reste ; la famille de Camille ne connaît pas son aromantisme et son asexualité. L'affichage sur l'ENT peut susciter des questions, sans révéler en lui-même une orientation. Une décision et une rétroaction modifiées, 532 autres préservées, récits et règles inchangés. Référence combinatoire historique Découverte/P07 recalculée (3963928). 440 parties runtime, sélection, contrôles publics et build réussis. Registres 71–72. A05–A15 réservés.

## 5 décembre — A05 validé par le responsable
V15 reste une scène de climat : le personnage entend une rumeur concernant un autre élève, portant éventuellement sur son intimité corporelle. Camille reste désormais ; Sofia avance. Neuf rétroactions individualisées, une décision modifiée. Récit et fiche publique alignés. 1156 lots communs valides, de quatre à huit situations différenciées et deux protections fixes. Règles inchangées ; références numériques de sélection actualisées. Comparaison des 533 décisions, 440 parties runtime, sélection, contrôles publics, build et neuf essais Chromium réussis. Registres 73–75. A06–A15 réservés.

## 5 décembre — A06 validé par le responsable
V04 : refus conditionnel à une différence entre le prénom utilisé au lycée et celui de la liste. Neuf rétroactions adaptées ; Noé reste, huit avancent. Fiche publique alignée, illustration explicitement limitée au cas de refus. Les 533 décisions et les règles de sélection restent identiques. 440 parties runtime, sélection, contrôles publics, build réussis. Registres 76–77. A07–A15 réservés.

## 5 décembre — A07 validé par le responsable
V08 : scène de climat explicitement observée ; orientation non hétérosexuelle et présomption d'attirance individuelle, sans présumer le genre de l'interlocuteur. Neuf rétroactions adaptées, neuf déplacements conservés. Fiche publique et mécanisme alignés. Les 533 décisions et les règles de sélection restent identiques. 440 parties runtime, sélection, contrôles publics et build réussis. Registres 78–79. A08–A15 réservés.

## 5 décembre — A08 validé par le responsable
Trois critères cumulatifs pour les obstacles indirects : exposition effective, pertinence du mécanisme, ancrage biographique. Guides alignés, six rétroactions réservées reformulées, exposition explicite dans V01/V02/V03/V14/V16 et fiches publiques alignées. Aucun déplacement modifié ; 533 décisions, statistiques et règles identiques. 440 parties runtime, sélection, contrôles publics, build et six essais Chromium réussis. L'application systématique des critères aux autres rétroactions reste à vérifier en recette générale. Registres 80–81. A09–A15 réservés.

## 5 décembre — A09 validé par le responsable
Inès reste en N04 et N11, avance en N05 et I13. Pouvoir se conformer à une norme ne signifie pas nécessairement ne pas subir ses effets. Deux récits précisés (N04/N05), neuf rétroactions, guides et fiches publiques alignés. Deux décisions modifiées, 531 autres préservées, règles inchangées. Référence combinatoire historique Découverte/P09 recalculée (32790736). Sélection, 440 parties runtime, contrôles publics, build réussis. Registres 82–83. A10–A15 réservés.
