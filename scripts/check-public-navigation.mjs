import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (filename) => readFile(path.join(root, filename), "utf8");
const requireText = (content, expected, label) => {
  if (!content.includes(expected)) throw new Error(`${label} absent : ${expected}`);
};

const routeSource = await read("src/utils/appRoute.ts");
const routeModule = ts.transpileModule(routeSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2023 },
}).outputText;
const routes = await import(`data:text/javascript;base64,${Buffer.from(routeModule).toString("base64")}`);

const cases = [
  ["", "home"], ["#", "home"], ["#/", "home"],
  ["#/jouer", "game"], ["#/personnages", "explorer-characters"],
  ["#/situations", "situations"], ["#/reperes", "reperes"],
  ["#/situations/focales/obstacles-visibles", "situations-focal"],
  ["#/situations/V01", "situation-detail"],
  ["#/personnages/p01", "character-biography"],
  ["#/personnages/mots-et-parcours", "characters-words"],
  ["#/personnages/quiz", "character-quiz"],
  ["#/reperes/r1", "repere-detail"],
  ["#/mots-utiles", "useful-words"],
  ["#/mots-utiles/mu-ori", "useful-word-detail"],
  ["#/situations/quiz", "situation-quiz"],
  ["#/inconnue", "not-found"],
];
for (const [hash, kind] of cases) {
  const actual = routes.parseAppRoute(hash);
  if (actual.kind !== kind) throw new Error(`Route ${hash || "(vide)"} : ${actual.kind} au lieu de ${kind}`);
}
const redirects = [
  ["#/explorer/personnages", "#/personnages"],
  ["#/explorer/personnages/P01", "#/personnages/p01"],
  ["#/comprendre", "#/reperes"],
  ["#/comprendre/modules", "#/reperes"],
  ["#/comprendre/modules/M12/section/usage", "#/reperes"],
  ["#/comprendre/glossaire/notion", "#/reperes"],
  ["#/comprendre/bibliographie/S164", "#/reperes"],
];
for (const [hash, target] of redirects) {
  const actual = routes.parseAppRoute(hash);
  if (actual.kind !== "redirect" || actual.target !== target) throw new Error(`Redirection invalide : ${hash}`);
}
if (routes.parseAppRoute("#/comprendre/route-invalide").kind !== "not-found") throw new Error("Une route Comprendre inconnue est redirigée par approximation");
if (routes.parseAppRoute("#/situations/V1").kind !== "not-found" || routes.parseAppRoute("#/situations/X17").kind !== "not-found") throw new Error("Un code Situation approximatif est accepté");
const lowercaseSituation = routes.parseAppRoute("#/situations/v01");
if (lowercaseSituation.kind !== "redirect" || lowercaseSituation.target !== "#/situations/V01") throw new Error("La normalisation d’un code Situation minuscule est invalide");
if (routes.parseAppRoute("#/personnages/quiz").kind !== "character-quiz") throw new Error("La route fixe Quiz Personnages n’est pas prioritaire");
if (routes.parseAppRoute("#/situations/quiz").kind !== "situation-quiz") throw new Error("La route fixe Quiz Situations n’est pas prioritaire");
for (const invalid of ["#/personnages/P1", "#/personnages/P001", "#/personnages/XP8", "#/personnages/Noe", "#/personnages/Jade"]) if (routes.parseAppRoute(invalid).kind !== "not-found") throw new Error(`Identifiant Personnage approximatif accepté : ${invalid}`);
const uppercaseCharacter = routes.parseAppRoute("#/personnages/XP08");
if (uppercaseCharacter.kind !== "redirect" || uppercaseCharacter.target !== "#/personnages/xp08") throw new Error("La normalisation d’un identifiant Personnage majuscule est invalide");
for (const [hash, type] of [["#/personnages/p01?from=game-preparation", "game-preparation"], ["#/personnages/p01?from=game", "game"]]) {
  const contextualCharacter = routes.parseAppRoute(hash);
  if (contextualCharacter.kind !== "character-biography" || contextualCharacter.context?.type !== type) throw new Error(`Origine de fiche Personnage refusée : ${hash}`);
}
const unsafeCharacterContext = routes.parseAppRoute("#/personnages/p01?from=https-evil");
if (unsafeCharacterContext.kind !== "redirect" || unsafeCharacterContext.target !== "#/personnages/p01") throw new Error("Origine libre de fiche Personnage non neutralisée");
const uppercaseRepere = routes.parseAppRoute("#/reperes/R1");
if (uppercaseRepere.kind !== "redirect" || uppercaseRepere.target !== "#/reperes/r1") throw new Error("La normalisation d’un Repère est invalide");
const uppercaseWord = routes.parseAppRoute("#/mots-utiles/MU-ORI");
if (uppercaseWord.kind !== "redirect" || uppercaseWord.target !== "#/mots-utiles/mu-ori") throw new Error("La normalisation d’un Mot utile est invalide");
for (const invalid of ["#/reperes/r0", "#/reperes/r6", "#/reperes/idee-du-jeu", "#/mots-utiles/mu", "#/mots-utiles/mu-or", "#/mots-utiles/orientation-sexuelle"]) if (routes.parseAppRoute(invalid).kind !== "not-found") throw new Error(`Route Repère ou Mot utile approximative acceptée : ${invalid}`);
const contextualWord = routes.parseAppRoute("#/mots-utiles/mu-ori?from=situation-V01");
if (contextualWord.kind !== "useful-word-detail" || contextualWord.context?.type !== "situation") throw new Error("Contexte Situation valide refusé");
const unsafeContext = routes.parseAppRoute("#/mots-utiles/mu-ori?from=https-evil");
if (unsafeContext.kind !== "redirect" || unsafeContext.target !== "#/mots-utiles/mu-ori") throw new Error("Contexte libre non neutralisé");
for (const hash of ["#/mots-utiles/mu-ori?from=https://example.org", "#/mots-utiles/mu-ori?from=https%3A%2F%2Fexample.org", "#/mots-utiles/mu-ori?from=../reperes/r1"]) {
  const route = routes.parseAppRoute(hash);
  if (route.kind !== "redirect" || route.target !== "#/mots-utiles/mu-ori") throw new Error(`Contexte extérieur ou mal formé non neutralisé : ${hash}`);
}

const home = await read("src/pages/public/PublicHomePage.tsx");
for (const expected of [
  "La marche des privilèges",
  "Comprendre pourquoi des personnes confrontées à une même situation ne rencontrent pas toujours les mêmes obstacles.",
  "Parcours actuel :", "LGBTI-phobies", "d’autres parcours thématiques",
  'href="#/jouer"', "Commencer une partie", "Comment se déroule une partie",
  'href="#/preparer"', "Préparer une séance", "Guide pédagogique", "séance accompagnée",
]) requireText(home, expected, "Accueil public");
for (const forbidden of ["public-home__cards", "Explorer Personnages", "title: \"Jouer\""]) if (home.includes(forbidden)) throw new Error(`Répétition de navigation sur l’accueil : ${forbidden}`);
for (const forbidden of ["progression", "score"]) if (home.includes(forbidden)) throw new Error(`Contenu interdit sur l’accueil : ${forbidden}`);

const frame = await read("src/components/public/PublicFrame.tsx");
for (const expected of [
  "Aller au contenu principal", 'href="#main-content"', '<header', '<nav', 'aria-label="Navigation principale"',
  'aria-current=', 'aria-expanded={menuOpen}', 'aria-controls="public-mobile-menu"', 'event.key !== "Escape"',
  'menuButton.current?.focus()', 'hidden={!menuOpen}', 'onClick={mobile ? () => setMenuOpen(false)',
  'id="main-content"', 'tabIndex={-1}', '<footer',
  "PUBLIC_BRAND", "Pascal Busac", "GPL-3.0-or-later", "CC BY 4.0", 'rel="license"',
  'route.kind === "home" && !eleaPresentation', "IA utilisée pour certains contenus et comme assistance à la conception.", "eu-ai-basic-black.png", "NOTICE-AI.md",
]) requireText(frame, expected, "Cadre public accessible");
const navigationOrder = ["Jouer", "Personnages", "Situations", "Repères"].map((label) => frame.indexOf(`label: "${label}"`));
if (navigationOrder.some((index) => index < 0) || navigationOrder.some((index, position) => position > 0 && index <= navigationOrder[position - 1])) throw new Error("Ordre de navigation invalide");
if (frame.includes("Comprendre")) throw new Error("Comprendre reste dans la navigation principale");

const app = await read("src/App.tsx");
for (const expected of [
  'lazy(() => import("./game/GameApp"))', "window.location.replace(route.target)",
  'document.title = titleForRoute(route)', 'document.getElementById("main-content")?.focus({ preventScroll: true })',
  'home: publicDocumentTitle(PUBLIC_ACTIVITY)', 'game: publicDocumentTitle(PUBLIC_ACTIVITY)', '"not-found": publicDocumentTitle("Page introuvable")',
]) requireText(app, expected, "Routage public");
if (app.includes('import("./pages/understand/') || app.includes('from "./game/GameApp"') || app.includes('from "./features/situations/SituationsApp"') || app.includes('from "./features/characters/CharactersApp"')) throw new Error("Chargement public non différé détecté");

const situations = await read("src/pages/public/StructuralPage.tsx");
for (const forbidden of ["generated-v2", "matrix", "feedback", "understand", "139_"]) if (situations.includes(forbidden)) throw new Error(`Dépendance interdite dans la page structurelle : ${forbidden}`);
const notFound = await read("src/pages/public/NotFoundPage.tsx");
for (const expected of ["Page introuvable", "Cette page n’existe pas.", "Accueil", "Jouer"]) requireText(notFound, expected, "Page inconnue");
if (notFound.includes("fragment")) throw new Error("Le fragment inconnu est rendu dans la page");

console.log(`Navigation publique contrôlée : ${cases.length} routes, ${redirects.length} redirections, 4 espaces principaux.`);
console.log("Accueil sans grille redondante, identité La marche des privilèges, parcours LGBTI+ explicite, titres, focus, menu mobile et page inconnue : conformes.");
