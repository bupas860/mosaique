import { getActiveCharactersForMode, isActiveGameModeId, type ActiveGameModeIdV2 } from "../../data/v2/activeModesRuntimeV2";
import { normalizedRuntimeBanksV2 } from "../../data/v2/allModesRuntimeV2";
import type { EditorialCharacterIdV2, EditorialSituationIdV2 } from "../../types/editorialV2";
import type { NormalizedRuntimeSituationV2 } from "../../types/runtimeV2";

/** La configuration est publique, sans donnée personnelle ni serveur. */
export interface TeacherSessionV1 {
  readonly version: 1;
  readonly title?: string;
  readonly mode: ActiveGameModeIdV2;
  readonly situationIds: readonly EditorialSituationIdV2[];
  readonly characterIds: readonly EditorialCharacterIdV2[];
}

const MODE_BANKS: Readonly<Record<ActiveGameModeIdV2, readonly ("visible-obstacles" | "ordinary-norms" | "invisible-effects" | "intersectionalities")[]>> = {
  discovery: ["visible-obstacles", "ordinary-norms", "invisible-effects"],
  "visible-obstacles": ["visible-obstacles"],
  "ordinary-norms": ["ordinary-norms"],
  "invisible-effects": ["invisible-effects"],
  intersectionalities: ["intersectionalities"],
};

export function teacherSituationsForMode(mode: ActiveGameModeIdV2): readonly NormalizedRuntimeSituationV2[] {
  return MODE_BANKS[mode].flatMap((bank) => normalizedRuntimeBanksV2[bank].situations);
}

export function validateTeacherSession(value: unknown): TeacherSessionV1 {
  if (!value || typeof value !== "object") throw new Error("Cette séance n'est pas valide.");
  const config = value as Record<string, unknown>;
  if (config.version !== 1 || typeof config.mode !== "string" || !isActiveGameModeId(config.mode)) {
    throw new Error("Cette version de séance n'est pas reconnue.");
  }
  const mode = config.mode;
  const situationIds = config.situationIds;
  const characterIds = config.characterIds;
  const maxSituations = mode === "intersectionalities" ? 16 : mode === "discovery" ? 45 : teacherSituationsForMode(mode).length;
  if (!Array.isArray(situationIds) || situationIds.length < 1 || situationIds.length > maxSituations ||
      !situationIds.every((id) => typeof id === "string") ||
      new Set(situationIds).size !== situationIds.length) {
    throw new Error(`Choisissez entre 1 et ${maxSituations} situations distinctes.`);
  }
  if (!Array.isArray(characterIds) || characterIds.length < 1 ||
      !characterIds.every((id) => typeof id === "string") ||
      new Set(characterIds).size !== characterIds.length) {
    throw new Error("Sélectionnez au moins un personnage distinct.");
  }
  const bank = new Map(teacherSituationsForMode(mode).map((s) => [s.id, s]));
  const availableCharacters = new Set(getActiveCharactersForMode(mode).map((c) => c.id));
  if (!situationIds.every((id) => bank.has(id as EditorialSituationIdV2)) ||
      !characterIds.every((id) => availableCharacters.has(id as EditorialCharacterIdV2))) {
    throw new Error("Une situation ou un personnage n'appartient pas au mode de cette séance.");
  }
  for (const id of situationIds) {
    const situation = bank.get(id as EditorialSituationIdV2)!;
    for (const characterId of characterIds) {
      const effect = situation.effectsByCharacter[characterId as EditorialCharacterIdV2];
      const feedback = situation.feedbacksByCharacter[characterId as EditorialCharacterIdV2];
      if (!effect || !feedback || effect !== feedback.decision) {
        throw new Error("Une situation ne possède pas d'interprétation pour un personnage sélectionné.");
      }
    }
  }
  const title = normalizeTeacherTitle(config.title);
  return {
    version: 1,
    ...(title ? { title } : {}),
    mode,
    situationIds: situationIds as EditorialSituationIdV2[],
    characterIds: characterIds as EditorialCharacterIdV2[],
  };
}

export function normalizeTeacherTitle(value: unknown): string {
  if (value === undefined) return "";
  if (typeof value !== "string" || value.length > 80 || /[\u0000-\u001f\u007f]/.test(value)) {
    throw new Error("Nom de séance invalide (80 caractères maximum).");
  }
  return value.trim();
}

// Format de transport v2 : tables figées, indépendantes de l'ordre des banques.
// Ne jamais réordonner ces tables ni réutiliser un identifiant. Nouveau format
// si le corpus dépasse la capacité de cette version.
const WIRE_MODES = ["discovery", "visible-obstacles", "ordinary-norms", "invisible-effects", "intersectionalities"] as const;
const numbered = (prefix: string, count: number) => Array.from({ length: count }, (_, i) => prefix + String(i + 1).padStart(2, "0"));
const WIRE_SITUATIONS = [...numbered("V",16), ...numbered("N",13), ...numbered("I",16), ...numbered("X",16)];
const WIRE_CHARACTERS = [...numbered("P",9), ...numbered("XP",8)];
const COMPACT_PREFIX = "2_";
function base64url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function fromBase64url(value: string): Uint8Array {
  const bytes = Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/")), char => char.charCodeAt(0));
  if (base64url(bytes) !== value) throw new Error("Encodage non canonique");
  return bytes;
}
// CRC-16/CCITT-FALSE : détection des erreurs de copie, pas une signature.
function checksum(bytes: Uint8Array): number {
  let crc = 0xffff;
  for (const byte of bytes) {
    crc ^= byte << 8;
    for (let bit = 0; bit < 8; bit++) crc = ((crc << 1) ^ ((crc & 0x8000) ? 0x1021 : 0)) & 0xffff;
  }
  return crc;
}
function wireId(table: readonly string[], id: string): number {
  const index = table.indexOf(id);
  if (index < 0) throw new Error("Identifiant non pris en charge par ce format de lien");
  return index;
}

/** Transport compact v2 ; le modèle de séance reste v1. Le titre reste réservé au lien enseignant. */
export function encodeTeacherSession(value: TeacherSessionV1, includeTitle = false): string {
  const valid = validateTeacherSession(value);
  const title = new TextEncoder().encode(includeTitle ? valid.title ?? "" : "");
  const body = Uint8Array.from([
    wireId(WIRE_MODES, valid.mode), valid.situationIds.length, valid.characterIds.length,
    ...valid.situationIds.map(id => wireId(WIRE_SITUATIONS, id)),
    ...valid.characterIds.map(id => wireId(WIRE_CHARACTERS, id)),
    ...title,
  ]);
  const crc = checksum(body);
  return COMPACT_PREFIX + base64url(Uint8Array.from([...body, crc >> 8, crc & 255]));
}

function decodeCompact(code: string): TeacherSessionV1 {
  const bytes = fromBase64url(code.slice(COMPACT_PREFIX.length));
  if (bytes.length < 7) throw new Error("Lien incomplet");
  const body = bytes.subarray(0, -2);
  if (checksum(body) !== ((bytes[bytes.length - 2] << 8) | bytes[bytes.length - 1])) throw new Error("Contrôle du lien incorrect");
  const [mode, count, characterCount] = body;
  const end = 3 + count + characterCount;
  if (!count || count > 45 || !characterCount || characterCount > 9 || end > body.length) throw new Error("Longueur invalide");
  const title = new TextDecoder("utf-8", { fatal: true }).decode(body.subarray(end));
  return validateTeacherSession({
    version: 1, mode: WIRE_MODES[mode], title,
    situationIds: Array.from(body.subarray(3, 3 + count), id => WIRE_SITUATIONS[id]),
    characterIds: Array.from(body.subarray(3 + count, end), id => WIRE_CHARACTERS[id]),
  });
}

export function decodeTeacherSession(code: string): TeacherSessionV1 {
  if (code.length < 8 || code.length > 2048 || !/^[A-Za-z0-9_-]+$/.test(code)) {
    throw new Error("Le lien de séance est invalide ou incomplet.");
  }
  try {
    if (code.startsWith(COMPACT_PREFIX)) return decodeCompact(code);
    // Compatibilité avec les anciens liens et l'historique local v1.
    const raw = new TextDecoder("utf-8", { fatal: true }).decode(fromBase64url(code));
    const payload: unknown = JSON.parse(raw);
    if (!payload || typeof payload !== "object") throw new Error("Format invalide");
    const data = payload as Record<string, unknown>;
    return validateTeacherSession({
      version: data.v, title: data.n, mode: data.m,
      situationIds: data.s, characterIds: data.c,
    });
  } catch {
    throw new Error("Impossible de lire cette séance. Demandez un nouveau lien à votre enseignant.");
  }
}

export function teacherSessionUrl(session: TeacherSessionV1): string {
  const url = new URL(window.location.href);
  url.hash = `#/jouer?seance=${encodeTeacherSession(session)}`;
  return url.toString();
}

export function teacherEditUrl(session: TeacherSessionV1): string {
  const url = new URL(window.location.href);
  url.hash = `#/preparer?config=${encodeTeacherSession(session, true)}`;
  return url.toString();
}
