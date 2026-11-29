import type { EditorialCharacterIdV2 } from "../types/editorialV2";
import type { UnderstandModuleId } from "../types/understand";

export type AppRoute =
  | { readonly kind: "home" }
  | { readonly kind: "teacher-configurator"; readonly sessionCode?: string; readonly savedId?: string }
  | { readonly kind: "game"; readonly sessionCode?: string }
  | { readonly kind: "explorer-characters" }
  | { readonly kind: "character-biography"; readonly characterId: EditorialCharacterIdV2; readonly context?: CharacterBiographyContext }
  | { readonly kind: "characters-words" }
  | { readonly kind: "character-quiz" }
  | { readonly kind: "situations" }
  | { readonly kind: "situations-focal"; readonly focalSlug: "obstacles-visibles" | "normes-ordinaires" | "effets-invisibles" | "intersectionnalites" }
  | { readonly kind: "situation-detail"; readonly code: string }
  | { readonly kind: "situation-quiz" }
  | { readonly kind: "reperes" }
  | { readonly kind: "repere-detail"; readonly repereId: string }
  | { readonly kind: "useful-words" }
  | { readonly kind: "useful-word-detail"; readonly wordId: string; readonly context?: UsefulWordContext }
  | { readonly kind: "redirect"; readonly target: string }
  | { readonly kind: "not-found"; readonly fragment: string };

const characterIds = new Set<EditorialCharacterIdV2>([
  "P01", "P02", "P03", "P04", "P05", "P06", "P07", "P08", "P09",
  "XP01", "XP02", "XP03", "XP04", "XP05", "XP06", "XP07", "XP08",
]);

const situationCodes = new Set([
  ...Array.from({ length: 16 }, (_, index) => `V${String(index + 1).padStart(2, "0")}`),
  ...Array.from({ length: 13 }, (_, index) => `N${String(index + 1).padStart(2, "0")}`),
  ...Array.from({ length: 16 }, (_, index) => `I${String(index + 1).padStart(2, "0")}`),
  ...Array.from({ length: 16 }, (_, index) => `X${String(index + 1).padStart(2, "0")}`),
]);

const focalSlugs = new Set(["obstacles-visibles", "normes-ordinaires", "effets-invisibles", "intersectionnalites"] as const);
const repereIds = new Set(["R1", "R2", "R3", "R4", "R5"]);
const usefulWordIds = new Set(["MU-ORI", "MU-ASE", "MU-ARO", "MU-IDG", "MU-EXG", "MU-CSX", "MU-SAN", "MU-PRO", "MU-CIN", "MU-COU", "MU-OUT", "MU-TRA", "MU-NBI", "MU-INT", "MU-CONF", "MU-OBS", "MU-PROT", "MU-NOR", "MU-INST", "MU-DISC", "MU-PRIV", "MU-POS", "MU-POUV", "MU-INTER", "MU-MARGE"]);

export type UsefulWordContext = { readonly type: "situation"; readonly code: string } | { readonly type: "journey" } | { readonly type: "repere"; readonly id: string } | { readonly type: "index" };
export type CharacterBiographyContext = { readonly type: "game-preparation" } | { readonly type: "game" };

export const HOME_HASH = "#/";
export const GAME_HASH = "#/jouer";
export const PERSONNAGES_HASH = "#/personnages";
export const SITUATIONS_HASH = "#/situations";
export const REPERES_HASH = "#/reperes";
export const USEFUL_WORDS_HASH = "#/mots-utiles";
export const LEGACY_EXPLORER_CHARACTERS_HASH = "#/explorer/personnages";
export const EXPLORER_CHARACTERS_HASH = PERSONNAGES_HASH;
export const UNDERSTAND_HASH = "#/comprendre";
export const UNDERSTAND_MODULES_HASH = `${UNDERSTAND_HASH}/modules`;

export function isEleaContext(search = window.location.search): boolean {
  return new URLSearchParams(search).get("context") === "elea";
}

export const understandReadingPathHash = (pathId: string) => `${UNDERSTAND_HASH}/parcours/${pathId}`;
export const understandModuleHash = (moduleId: UnderstandModuleId, sectionId?: string) => `${UNDERSTAND_MODULES_HASH}/${moduleId}${sectionId ? `/section/${sectionId}` : ""}`;
export const understandGlossaryHash = (notionId?: string) => `${UNDERSTAND_HASH}/glossaire${notionId ? `/${notionId}` : ""}`;
export const understandBibliographyHash = (sourceId?: string) => `${UNDERSTAND_HASH}/bibliographie${sourceId ? `/${sourceId}` : ""}`;

export function characterBiographyHash(characterId: EditorialCharacterIdV2, context?: CharacterBiographyContext): string {
  const suffix = context?.type === "game-preparation" ? "?from=game-preparation" : context?.type === "game" ? "?from=game" : "";
  return `${PERSONNAGES_HASH}/${characterId.toLowerCase()}${suffix}`;
}

export function repereHash(id: string): string { return `${REPERES_HASH}/${id.toLowerCase()}`; }
export function usefulWordHash(id: string, context?: UsefulWordContext): string {
  const suffix = context?.type === "situation" ? `?from=situation-${context.code}` : context?.type === "journey" ? "?from=parcours" : context?.type === "repere" ? `?from=${context.id.toLowerCase()}` : context?.type === "index" ? "?from=index" : "";
  return `${USEFUL_WORDS_HASH}/${id.toLowerCase()}${suffix}`;
}

function parseUsefulWordContext(value: string | undefined): UsefulWordContext | undefined {
  if (!value) return undefined;
  if (value === "parcours") return { type: "journey" };
  if (value === "index") return { type: "index" };
  const repere = value.match(/^r([1-5])$/i); if (repere) return { type: "repere", id: `R${repere[1]}` };
  const situation = value.match(/^situation-([VNIX]\d{2})$/); if (situation && situationCodes.has(situation[1])) return { type: "situation", code: situation[1] };
  return undefined;
}

function parseCharacterBiographyContext(value: string | undefined): CharacterBiographyContext | undefined {
  if (value === "game-preparation") return { type: "game-preparation" };
  if (value === "game") return { type: "game" };
  return undefined;
}

function isLegacyUnderstandRoute(hash: string): boolean {
  return hash === UNDERSTAND_HASH
    || hash === UNDERSTAND_MODULES_HASH
    || /^#\/comprendre\/parcours\/R[1-4]$/.test(hash)
    || /^#\/comprendre\/modules\/M(?:0[1-9]|1[0-2])(?:\/section\/[a-z0-9-]+)?$/.test(hash)
    || /^#\/comprendre\/glossaire(?:\/[a-z0-9-]+)?$/.test(hash)
    || /^#\/comprendre\/bibliographie(?:\/S\d{3})?$/.test(hash);
}

export function parseAppRoute(hash = window.location.hash): AppRoute {
  if (!hash || hash === "#" || hash === HOME_HASH) return { kind: "home" };
  if (hash === GAME_HASH) return { kind: "game" };
  if (hash.startsWith(`${GAME_HASH}?`)) {
    const params = new URLSearchParams(hash.slice(GAME_HASH.length + 1));
    const sessionCode = params.get("seance");
    if (sessionCode !== null) return { kind: "game", sessionCode };
    return { kind: "not-found", fragment: hash };
  }
  if (hash === "#/preparer") return { kind: "teacher-configurator" };
  if (hash.startsWith("#/preparer?")) {
    const params = new URLSearchParams(hash.slice("#/preparer?".length));
    const sessionCode = params.get("config");
    if (sessionCode !== null) return { kind: "teacher-configurator", sessionCode, ...(params.get("local") ? { savedId: params.get("local")! } : {}) };
    return { kind: "not-found", fragment: hash };
  }
  if (hash === PERSONNAGES_HASH) return { kind: "explorer-characters" };
  if (hash === `${PERSONNAGES_HASH}/mots-et-parcours`) return { kind: "characters-words" };
  if (hash === `${PERSONNAGES_HASH}/quiz`) return { kind: "character-quiz" };
  const characterRoute = hash.match(/^#\/personnages\/(p\d{2}|xp\d{2})(?:\?from=([^#]*))?$/i);
  if (characterRoute) {
    const characterId = characterRoute[1].toUpperCase() as EditorialCharacterIdV2;
    if (!characterIds.has(characterId)) return { kind: "not-found", fragment: hash };
    const context = parseCharacterBiographyContext(characterRoute[2]);
    const canonical = characterBiographyHash(characterId, context);
    if (hash !== canonical) return { kind: "redirect", target: canonical };
    return { kind: "character-biography", characterId, context };
  }
  if (hash === SITUATIONS_HASH) return { kind: "situations" };
  const focalRoute = hash.match(/^#\/situations\/focales\/([a-z-]+)$/);
  if (focalRoute && focalSlugs.has(focalRoute[1] as never)) return { kind: "situations-focal", focalSlug: focalRoute[1] as "obstacles-visibles" | "normes-ordinaires" | "effets-invisibles" | "intersectionnalites" };
  if (hash === "#/situations/quiz") return { kind: "situation-quiz" };
  const situationRoute = hash.match(/^#\/situations\/([vnix]\d{2})$/i);
  if (situationRoute) {
    const code = situationRoute[1].toUpperCase();
    if (!situationCodes.has(code)) return { kind: "not-found", fragment: hash };
    if (situationRoute[1] !== code) return { kind: "redirect", target: `${SITUATIONS_HASH}/${code}` };
    return { kind: "situation-detail", code };
  }
  if (hash === REPERES_HASH) return { kind: "reperes" };
  const repereRoute = hash.match(/^#\/reperes\/(r[1-5])$/i);
  if (repereRoute) {
    const repereId = repereRoute[1].toUpperCase();
    if (!repereIds.has(repereId)) return { kind: "not-found", fragment: hash };
    if (repereRoute[1] !== repereRoute[1].toLowerCase()) return { kind: "redirect", target: repereHash(repereId) };
    return { kind: "repere-detail", repereId };
  }
  if (hash === USEFUL_WORDS_HASH) return { kind: "useful-words" };
  const wordRoute = hash.match(/^#\/mots-utiles\/(mu-[a-z]+)(?:\?from=([^#]*))?$/i);
  if (wordRoute) {
    const wordId = wordRoute[1].toUpperCase();
    if (!usefulWordIds.has(wordId)) return { kind: "not-found", fragment: hash };
    const context = parseUsefulWordContext(wordRoute[2]);
    const canonical = usefulWordHash(wordId, context);
    if (hash !== canonical) return { kind: "redirect", target: canonical };
    return { kind: "useful-word-detail", wordId, context };
  }
  if (hash === LEGACY_EXPLORER_CHARACTERS_HASH) return { kind: "redirect", target: PERSONNAGES_HASH };
  if (isLegacyUnderstandRoute(hash)) return { kind: "redirect", target: REPERES_HASH };
  const match = hash.match(/^#\/explorer\/personnages\/(P\d{2}|XP\d{2})$/);
  if (match) {
    const characterId = match[1] as EditorialCharacterIdV2;
    return characterIds.has(characterId) ? { kind: "redirect", target: characterBiographyHash(characterId) } : { kind: "not-found", fragment: hash };
  }
  return { kind: "not-found", fragment: hash };
}

export function subscribeAppRoute(listener: () => void): () => void {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}
