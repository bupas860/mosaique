import { decodeTeacherSession, encodeTeacherSession, validateTeacherSession, type TeacherSessionV1 } from "./teacherConfig";

const KEY = "mosaique.teacher-sessions.v1";
export interface SavedTeacherSession {
  readonly id: string;
  readonly updatedAt: string;
  readonly session: TeacherSessionV1;
}

export function readSavedSessions(): SavedTeacherSession[] {
  const raw = localStorage.getItem(KEY);
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error("Historique local illisible.");
  const ids = new Set<string>();
  return parsed.map(item => {
    if (!item || typeof item.id !== "string" || ids.has(item.id) ||
        typeof item.updatedAt !== "string" || !Number.isFinite(Date.parse(item.updatedAt)) ||
        typeof item.code !== "string") throw new Error("Historique local illisible.");
    const session = decodeTeacherSession(item.code);
    if (!session.title) throw new Error("Séance enregistrée sans nom.");
    ids.add(item.id);
    return { id: item.id, updatedAt: item.updatedAt, session };
  });
}
function writeSavedSessions(entries: SavedTeacherSession[]) {
  localStorage.setItem(KEY, JSON.stringify(entries.map(entry => ({
    id: entry.id, updatedAt: entry.updatedAt, code: encodeTeacherSession(entry.session, true),
  }))));
}
export function saveTeacherSession(session: TeacherSessionV1, updateId?: string, expectedRevision?: string): SavedTeacherSession[] {
  const valid = validateTeacherSession(session);
  if (!valid.title) throw new Error("Donnez un nom à votre séance.");
  const entries = readSavedSessions();
  if (updateId && !entries.some(entry => entry.id === updateId)) throw new Error("Cette séance a été retirée de l'historique. Enregistrez une nouvelle copie.");
  if (updateId && entries.find(item => item.id === updateId)?.updatedAt !== expectedRevision) throw new Error("Cette séance a changé dans un autre onglet. Enregistrez une copie ou rouvrez la version enregistrée.");
  const entry = { id: updateId ?? crypto.randomUUID(), updatedAt: new Date().toISOString(), session: valid };
  const next = [entry, ...entries.filter(item => item.id !== entry.id)];
  writeSavedSessions(next);
  return next;
}
export function deleteSavedSession(id: string): SavedTeacherSession[] {
  const next = readSavedSessions().filter(item => item.id !== id);
  writeSavedSessions(next);
  return next;
}
