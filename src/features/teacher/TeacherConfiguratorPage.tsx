import { useEffect, useMemo, useState } from "react";
import AppBackground from "../../components/AppBackground";
import StudentSessionQr from "./StudentSessionQr";
import { readSavedSessions, saveTeacherSession, deleteSavedSession, type SavedTeacherSession } from "./savedSessions";
import { getCharacterPublicTagsV2 } from "../../data/v2/characterPublicTagsV2";
import { getPublicBiographyV2 } from "../../data/v2/publicBiographiesV2";
import { getSituationIllustrationV2 } from "../../data/v2/situationIllustrationsV2";
import { getActiveCharactersForMode } from "../../data/v2/activeModesRuntimeV2";
import type { EditorialCharacterIdV2, EditorialSituationIdV2 } from "../../types/editorialV2";
import type { NormalizedRuntimeSituationV2 } from "../../types/runtimeV2";
import {
  decodeTeacherSession,
  teacherSessionUrl,
  teacherEditUrl,
  encodeTeacherSession,
  teacherSituationsForMode,
  validateTeacherSession,
  type TeacherSessionV1,
} from "./teacherConfig";
import { reviewTeacherSelection } from "./pedagogicalReview";
import { MATRIX_DIMENSIONS, type MatrixDimensionId } from "./situationMatrixData";
import rawTags from "./situationMatrixTaxonomy.json";

type Gallery = "general" | "intersectionalities";
type Stage = "situations" | "characters" | "share";
type Choices = { situationIds: EditorialSituationIdV2[]; characterIds: EditorialCharacterIdV2[] };
type Tags = Readonly<Record<string, { readonly dimensions: readonly MatrixDimensionId[] }>>;

const taxonomy = rawTags as Tags;
const EMPTY: Choices = { situationIds: [], characterIds: [] };
const FAMILY_NAMES: Readonly<Record<string, string>> = {
  "visible-obstacles": "Obstacles visibles",
  "ordinary-norms": "Normes ordinaires",
  "invisible-effects": "Effets invisibles",
  intersectionalities: "Intersectionnalités",
};
const STEP_BUTTONS: { id: Stage; label: string }[] = [
  { id: "situations", label: "1. Situations" },
  { id: "characters", label: "2. Personnages" },
  { id: "share", label: "3. Vérifier et partager" },
];

function normalize(value: string): string {
  return value.toLocaleLowerCase("fr").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function readEditLink(code?: string) {
  if (!code) return { loaded: undefined, error: false };
  try { return { loaded: decodeTeacherSession(code), error: false }; }
  catch { return { loaded: undefined, error: true }; }
}

export default function TeacherConfiguratorPage({ initialCode, initialSavedId }: { readonly initialCode?: string; readonly initialSavedId?: string }) {
  const [opening] = useState(() => readEditLink(initialCode));
  const [gallery, setGallery] = useState<Gallery>(
    opening.loaded?.mode === "intersectionalities" ? "intersectionalities" : "general",
  );
  const [allChoices, setAllChoices] = useState<Record<Gallery, Choices>>(() => ({
    general: opening.loaded && opening.loaded.mode !== "intersectionalities"
      ? { situationIds: [...opening.loaded.situationIds], characterIds: [...opening.loaded.characterIds] }
      : { ...EMPTY, situationIds: [], characterIds: [] },
    intersectionalities: opening.loaded?.mode === "intersectionalities"
      ? { situationIds: [...opening.loaded.situationIds], characterIds: [...opening.loaded.characterIds] }
      : { ...EMPTY, situationIds: [], characterIds: [] },
  }));
  const [titles, setTitles] = useState<Record<Gallery, string>>(() => ({
    general: opening.loaded?.mode !== "intersectionalities" ? opening.loaded?.title ?? "" : "",
    intersectionalities: opening.loaded?.mode === "intersectionalities" ? opening.loaded.title ?? "" : "",
  }));
  const [historyInitial] = useState(() => {
    try { return { entries: readSavedSessions(), error: "" }; }
    catch { return { entries: [] as SavedTeacherSession[], error: "Historique local inaccessible ou illisible. Vos liens de reprise restent utilisables." }; }
  });
  const [savedSessions, setSavedSessions] = useState(historyInitial.entries);
  const [historyMessage, setHistoryMessage] = useState(historyInitial.error);
  const [savedIds, setSavedIds] = useState<Partial<Record<Gallery, string>>>(() => {
    if (!opening.loaded) return {};
    const match = historyInitial.entries.find(entry => entry.id === initialSavedId && encodeTeacherSession(entry.session, true) === encodeTeacherSession(opening.loaded!, true));
    return match ? { [opening.loaded.mode === "intersectionalities" ? "intersectionalities" : "general"]: match.id } : {};
  });
  const [savedRevisions, setSavedRevisions] = useState<Partial<Record<Gallery, string>>>(() => {
    const match = historyInitial.entries.find(entry => entry.id === initialSavedId);
    return match && opening.loaded ? { [opening.loaded.mode === "intersectionalities" ? "intersectionalities" : "general"]: match.updatedAt } : {};
  });
  useEffect(() => {
    const refresh = () => {
      try { setSavedSessions(readSavedSessions()); }
      catch { setHistoryMessage("Historique local inaccessible ou illisible."); }
    };
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    return () => { window.removeEventListener("storage", refresh); window.removeEventListener("focus", refresh); };
  }, []);
  const [stage, setStage] = useState<Stage>("situations");
  const [search, setSearch] = useState("");
  const [openFamilies, setOpenFamilies] = useState<string[]>(Object.keys(FAMILY_NAMES));
  const [dimensionFilters, setDimensionFilters] = useState<MatrixDimensionId[]>([]);
  const [selectedOnly, setSelectedOnly] = useState(false);
  const [openedCharacterId, setOpenedCharacterId] = useState<EditorialCharacterIdV2 | null>(null);
  const [openedId, setOpenedId] = useState<EditorialSituationIdV2 | null>(null);
  const [copied, setCopied] = useState<"student" | "teacher" | null>(null);

  const mode = gallery === "general" ? "discovery" : "intersectionalities";
  const characters = useMemo(() => getActiveCharactersForMode(mode), [mode]);
  const situations = useMemo(() => teacherSituationsForMode(mode), [mode]);
  const choices = allChoices[gallery];

  const shown = useMemo(() => situations.filter((situation) => {
    if (selectedOnly && !choices.situationIds.includes(situation.id)) return false;
    if (dimensionFilters.length > 0 && !(taxonomy[situation.id]?.dimensions ?? [])
      .some((tag) => dimensionFilters.includes(tag))) return false;
    const text = normalize([
      situation.id, situation.title, situation.playerText, situation.mechanism, situation.subfamily ?? "",
    ].join(" "));
    return text.includes(normalize(search.trim()));
  }), [situations, selectedOnly, choices.situationIds, dimensionFilters, search]);

  const session: TeacherSessionV1 = {
    version: 1, mode, situationIds: choices.situationIds, characterIds: choices.characterIds, title: titles[gallery],
  };
  const review = useMemo(
    () => reviewTeacherSelection(session),
    [mode, choices.situationIds, choices.characterIds],
  );

  let link = "";
  let editLink = "";
  try {
    validateTeacherSession(session);
    link = teacherSessionUrl(session);
    editLink = teacherEditUrl(session);
  } catch { /* Aucun lien tant que la séance n'est pas complète. */ }

  function update(change: Partial<Choices>) {
    setAllChoices((before) => ({
      ...before,
      [gallery]: { ...before[gallery], ...change },
    }));
    setCopied(null);
  }

  function saveCurrent(asCopy = false) {
    try {
      const next = saveTeacherSession(session, asCopy ? undefined : savedIds[gallery], asCopy ? undefined : savedRevisions[gallery]);
      setSavedSessions(next);
      setSavedIds(before => ({ ...before, [gallery]: next[0].id }));
      setSavedRevisions(before => ({ ...before, [gallery]: next[0].updatedAt }));
      setHistoryMessage(asCopy ? "Copie enregistrée dans ce navigateur." : "Séance enregistrée dans ce navigateur.");
    } catch (error) {
      setHistoryMessage(error instanceof Error ? error.message : "Impossible d’enregistrer la séance.");
    }
  }

  function removeSaved(entry: SavedTeacherSession) {
    if (!window.confirm(`Retirer « ${entry.session.title} » de l’historique de ce navigateur ? Les liens déjà diffusés resteront utilisables.`)) return;
    try {
      setSavedSessions(deleteSavedSession(entry.id));
      setSavedIds(before => Object.fromEntries(Object.entries(before).filter(([, id]) => id !== entry.id)));
      setHistoryMessage("Séance retirée de l’historique local.");
    } catch { setHistoryMessage("Impossible de retirer cette séance."); }
  }

  function toggleSituation(id: EditorialSituationIdV2) {
    const previous = choices.situationIds;
    update({ situationIds: previous.includes(id)
      ? previous.filter((item) => item !== id)
      : [...previous, id] });
  }

  function toggleCharacter(id: EditorialCharacterIdV2) {
    const previous = choices.characterIds;
    update({ characterIds: previous.includes(id)
      ? previous.filter((item) => item !== id)
      : [...previous, id] });
  }

  function switchGallery(next: Gallery) {
    if (gallery === next) return;
    setGallery(next);
    setOpenedCharacterId(null);
    setStage("situations");
    setSearch("");
    setOpenFamilies(Object.keys(FAMILY_NAMES));
    setDimensionFilters([]);
    setSelectedOnly(false);
    setOpenedId(null);
    setCopied(null);
  }

  function changeStage(next: Stage) {
    setStage(next);
    setOpenedId(null);
    setOpenedCharacterId(null);
    document.getElementById("teacher-stage-tabs")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function copy(kind: "student" | "teacher") {
    const url = kind === "student" ? link : editLink;
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(kind);
    } catch {
      const field = document.querySelector<HTMLInputElement>(
        kind === "student" ? "#teacher-session-url" : "#teacher-edit-url",
      );
      field?.focus();
      field?.select();
    }
  }

  const count = choices.situationIds.length;
  const done = count >= 1 && count <= situations.length && choices.characterIds.length >= 1;
  const protectedCount = choices.situationIds.filter((id) => situations.some((s) => s.id === id && s.protective)).length;

  function situationRow(situation: NormalizedRuntimeSituationV2) {
    const checked = choices.situationIds.includes(situation.id);
    const isOpen = openedId === situation.id;
    const illustration = isOpen ? getSituationIllustrationV2(situation.id) : undefined;
    return <tbody key={situation.id} className={checked ? "bg-teal-50" : "bg-white"}>
      <tr className="border-b border-slate-200 hover:bg-slate-50">
        <td className="w-8 px-1.5 py-0 text-center align-middle">
          <input type="checkbox" className="h-5 w-5 cursor-pointer accent-teal-700" checked={checked}
            onChange={() => toggleSituation(situation.id)}
            aria-label={`Choisir ${situation.id} — ${situation.title}`}
            data-situation-checkbox={situation.id} />
        </td>
        <td className="min-w-0 px-1 py-0">
          <button type="button" onClick={() => setOpenedId(isOpen ? null : situation.id)}
            aria-expanded={isOpen} aria-controls={`teacher-detail-${situation.id}`}
            data-situation-detail={situation.id}
            className="flex min-h-9 w-full flex-wrap items-center gap-x-1.5 gap-y-0 px-1 py-1.5 text-left hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-blue-700">
            <span aria-hidden="true" className="w-3 shrink-0 text-blue-800">{isOpen ? "▾" : "▸"}</span>
            <span className="w-7 shrink-0 font-mono text-xs font-bold text-slate-500">{situation.id}</span>
            <strong className="min-w-[7rem] flex-1 text-sm font-semibold text-slate-950">{situation.title}</strong>
            {situation.protective && <span className="ml-auto rounded bg-teal-100 px-1 py-0.5 text-[10px] font-semibold text-teal-950">Protectrice</span>}
          </button>
        </td>
      </tr>
      {isOpen && <tr id={`teacher-detail-${situation.id}`} className="border-b border-blue-300 bg-blue-50">
        <td colSpan={2} className="p-3" data-testid="teacher-situation-detail">
          <div className={`grid items-start gap-3 ${gallery === "intersectionalities" ? "md:grid-cols-[minmax(0,320px)_minmax(0,1fr)]" : ""}`}>
            {illustration && <img src={illustration.source} alt={illustration.alt} className="h-auto w-full rounded-md border border-slate-300 bg-white object-contain" data-testid="teacher-situation-image" />}
            <div className="min-w-0 text-sm">
              <p className="font-bold text-blue-900">Situation dans le jeu</p>
              <p className="mt-1 whitespace-pre-line leading-relaxed text-slate-800">{situation.playerText}</p>
              {situation.question && <p className="mt-2 text-slate-800"><strong>Question :</strong> {situation.question}</p>}
              <p className="mt-3 font-bold text-slate-900">Explication pédagogique</p>
              <p className="mt-1 leading-relaxed text-slate-800">{situation.mechanism}</p>
              {situation.interpretation && <p className="mt-2 leading-relaxed text-slate-700">{situation.interpretation}</p>}
              {situation.vigilance && <p className="mt-2 text-amber-950"><strong>Point de vigilance :</strong> {situation.vigilance}</p>}
            </div>
          </div>
          <button type="button" onClick={() => toggleSituation(situation.id)}
            className={`mt-4 min-h-11 rounded-lg px-5 py-2 font-bold ${checked ? "border-2 border-teal-700 bg-white text-teal-900" : "bg-blue-700 text-white"}`}>
            {checked ? "✓ Retirer de ma séance" : "+ Ajouter à ma séance"}
          </button>
        </td>
      </tr>}
    </tbody>;
  }

  return <AppBackground as="main" className="teacher-configurator" style={{ overflow: "clip" }}>
    <div className="mx-auto max-w-[1500px] space-y-2 px-3 pt-2 pb-8 sm:px-5 sm:pt-3">
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h1 className="text-xl font-black text-slate-950 sm:text-2xl">Créer ma séance personnalisée</h1>
        <a href="#/" className="text-sm font-semibold text-blue-800 underline">← Accueil</a>
        {opening.error && <p role="alert" className="w-full text-sm text-red-900">Le lien de modification est invalide.</p>}
        {opening.loaded && <p role="status" className="w-full text-sm text-teal-950">Séance retrouvée : ses choix sont préremplis.</p>}
      </header>
      <p className="text-sm leading-snug text-slate-700" data-testid="teacher-quick-guide">
        Composez librement votre séance : <strong>1.</strong> Choisissez les situations à proposer. <strong>2.</strong> Sélectionnez les personnages que les élèves pourront incarner. <strong>3.</strong> Vérifiez votre sélection, puis partagez le lien ou le QR code avec votre classe.
      </p>
      <details className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm" data-testid="teacher-history">
        <summary className="cursor-pointer font-bold text-blue-950">Mes séances enregistrées ({savedSessions.length})</summary>
        <p className="mt-2 text-xs text-slate-600">Conservées uniquement dans ce navigateur, sans compte. Gardez aussi vos liens enseignant pour les retrouver sur un autre appareil. Ouvrir une séance crée un nouvel onglet.</p>
        {savedSessions.length === 0 && <p className="mt-2 text-slate-700">Aucune séance enregistrée. Nommez et enregistrez une séance à l’étape 3.</p>}
        <ul className="mt-2 divide-y divide-slate-200">
          {savedSessions.map(entry => <li key={entry.id} data-saved-session={entry.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <div className="min-w-0"><strong className="break-words text-slate-950">{entry.session.title}</strong>
              <p className="text-xs text-slate-600">{entry.session.situationIds.length} situation(s) · {entry.session.characterIds.length} personnage(s) · {entry.session.mode === "intersectionalities" ? "Intersectionnalités" : "Situations générales"} · {new Date(entry.updatedAt).toLocaleString("fr-FR")}</p></div>
            <div className="flex flex-wrap gap-2">
              <a href={teacherEditUrl(entry.session) + "&local=" + encodeURIComponent(entry.id)} target="_blank" rel="noopener noreferrer" className="rounded border border-blue-700 px-3 py-2 font-semibold text-blue-900">Ouvrir ↗</a>
              <button type="button" onClick={() => removeSaved(entry)} className="rounded border border-red-300 px-3 py-2 font-semibold text-red-900">Retirer</button>
            </div>
          </li>)}
        </ul>
      </details>
      {historyMessage && <p role="status" className="text-sm text-slate-700" data-testid="teacher-history-status">{historyMessage}</p>}
      <div className="flex flex-wrap items-center gap-2 text-sm" role="group" aria-label="Type de séance">
        <span className="font-semibold text-slate-700">Type de séance :</span>
        <button type="button" onClick={() => switchGallery("general")} aria-pressed={gallery === "general"} data-gallery-tab="general"
          className={`rounded-md border px-3 py-1.5 font-semibold ${gallery === "general" ? "border-blue-700 bg-blue-100 text-blue-950" : "border-slate-300 bg-white text-slate-700"}`}>Situations générales (45)</button>
        <button type="button" onClick={() => switchGallery("intersectionalities")} aria-pressed={gallery === "intersectionalities"} data-gallery-tab="intersectionalities"
          className={`rounded-md border px-3 py-1.5 font-semibold ${gallery === "intersectionalities" ? "border-violet-700 bg-violet-100 text-violet-950" : "border-slate-300 bg-white text-slate-700"}`}>Intersectionnalités (16)</button>
        <span className="text-xs text-slate-600">Deux galeries distinctes</span>
      </div>
      <nav id="teacher-stage-tabs" className="flex flex-wrap gap-1.5" aria-label="Étapes de préparation">
        {STEP_BUTTONS.map((item) => <button key={item.id} type="button" onClick={() => changeStage(item.id)}
          aria-current={stage === item.id ? "step" : undefined}
          data-stage-tab={item.id}
          className={`min-h-9 flex-1 rounded-md border px-3 py-1.5 text-left text-sm font-bold ${stage === item.id ? "border-blue-700 bg-blue-700 text-white" : "border-slate-300 bg-white text-blue-900 hover:bg-blue-50"}`}>
          {item.label}
          {item.id === "situations" && <span className="ml-2 font-normal">({count})</span>}
          {item.id === "characters" && <span className="ml-2 font-normal">({choices.characterIds.length}/{characters.length})</span>}
        </button>)}
      </nav>

      {stage === "situations" && <section className="rounded-lg border border-slate-300 bg-white p-2 sm:p-3" aria-labelledby="teacher-situations-heading">
        <h2 id="teacher-situations-heading" className="sr-only">Choisir les situations</h2>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <label className="flex min-w-0 flex-1 items-center gap-2">
            <span className="sr-only">Rechercher une situation</span>
            <input id="teacher-search" type="search" value={search}
              onChange={(e) => { setSearch(e.target.value); if (e.target.value.trim()) setOpenFamilies(Object.keys(FAMILY_NAMES)); }}
              placeholder="Rechercher : titre, numéro, mot…" className="min-w-0 flex-1 rounded-lg border border-slate-400 bg-white px-3 py-2 text-sm" />
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" className="h-4 w-4 accent-blue-700" checked={selectedOnly}
              onChange={(e) => { setSelectedOnly(e.target.checked); if (e.target.checked) setOpenFamilies(Object.keys(FAMILY_NAMES)); }} />
            Mes situations cochées
          </label>
          {count > 0 && <button type="button" className="rounded border border-red-300 px-2 py-1 text-sm font-semibold text-red-900"
            onClick={() => update({ situationIds: [] })}>Tout décocher</button>}
        </div>
        <details className="mt-1 text-xs text-slate-700">
          <summary className="cursor-pointer font-semibold text-blue-900">Filtres thématiques complémentaires{dimensionFilters.length ? ` (${dimensionFilters.length})` : ""}</summary>
          <fieldset className="mt-2">
            <legend className="sr-only">Repères complémentaires</legend>
            <div className="flex flex-wrap gap-2">
              {MATRIX_DIMENSIONS.map(({ id, short }) => <label key={id} className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-slate-300 px-2 py-1 text-sm">
                <input type="checkbox" className="h-4 w-4 accent-blue-700" checked={dimensionFilters.includes(id)}
                  onChange={() => { setDimensionFilters((before) => before.includes(id) ? before.filter((item) => item !== id) : [...before, id]); setOpenFamilies(Object.keys(FAMILY_NAMES)); }} />
                {short}
              </label>)}
            </div>
          </fieldset>
        </details>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-1 text-xs">
          <p className="text-slate-600" role="status">{shown.length} sur {situations.length} situations correspondent aux filtres.</p>
          {(search || dimensionFilters.length || selectedOnly) && <button type="button" className="font-semibold text-blue-900 underline"
            onClick={() => { setSearch(""); setDimensionFilters([]); setSelectedOnly(false); setOpenFamilies(Object.keys(FAMILY_NAMES)); setOpenedId(null); }}>Effacer les filtres</button>}
          <div className="flex gap-3">
            <button type="button" className="font-semibold text-blue-900 underline" onClick={() => setOpenFamilies(Object.keys(FAMILY_NAMES))}>Tout déplier</button>
            <button type="button" className="font-semibold text-blue-900 underline" onClick={() => { setOpenFamilies([]); setOpenedId(null); }}>Tout replier</button>
          </div>
        </div>
        <div className="sticky top-0 z-30 mt-2 flex flex-wrap items-center justify-between gap-2 rounded-md border border-blue-200 bg-white px-3 py-2 shadow-sm" data-testid="teacher-next-bar">
          <p className="text-sm font-bold text-slate-800" aria-live="polite" data-testid="teacher-situation-counter">{count} situation{count > 1 ? "s" : ""} cochée{count > 1 ? "s" : ""}</p>
          <button type="button" disabled={count === 0} onClick={() => changeStage("characters")} className="min-h-10 rounded-md bg-blue-700 px-3 py-2 text-sm font-bold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50">
            Valider les situations et choisir les personnages →
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-600">Cochez les situations souhaitées. Cliquez sur leur titre pour voir l’illustration et la fiche.</p>
        <div className={`mt-2 grid items-start gap-2 ${gallery === "general" ? "lg:grid-cols-3" : ""}`} data-testid="teacher-family-grid">
          {Object.entries(FAMILY_NAMES).filter(([id]) => situations.some((situation) => situation.modeId === id)).map(([id, name]) => {
            const all = situations.filter((situation) => situation.modeId === id);
            const matching = shown.filter((situation) => situation.modeId === id);
            const selected = all.filter((situation) => choices.situationIds.includes(situation.id)).length;
            const expanded = openFamilies.includes(id);
            if (!matching.length && (search || dimensionFilters.length || selectedOnly)) return null;
            return <div key={id} className="min-w-0 overflow-hidden rounded-md border border-slate-300 bg-white" data-family-column={id}>
              <h3 className="border-b border-slate-300 bg-slate-200">
                <button type="button" aria-expanded={expanded} data-family-toggle={id}
                  onClick={() => setOpenFamilies((before) => before.includes(id) ? before.filter((item) => item !== id) : [...before, id])}
                  className="flex min-h-10 w-full flex-wrap items-center gap-x-2 gap-y-0 px-2 py-1 text-left text-sm hover:bg-blue-100">
                  <span aria-hidden="true" className="text-blue-800">{expanded ? "▾" : "▸"}</span>
                  <span className="font-bold text-slate-950">{name}</span>
                  <span className="ml-auto text-xs font-normal text-slate-600">{selected}/{all.length} cochées</span>
                </button>
              </h3>
              {expanded && <table className="w-full table-fixed border-collapse text-left text-sm" data-testid="teacher-situations-table">
                <caption className="sr-only">Situations : {name}</caption>
                <colgroup><col className="w-8" /><col /></colgroup>
                <thead className="sr-only"><tr><th scope="col">Choix</th><th scope="col">Situation et fiche</th></tr></thead>
                {matching.map((situation) => situationRow(situation))}
              </table>}
            </div>;
          })}
          {shown.length === 0 && <p className="p-3 text-sm text-slate-700">Aucune situation ne correspond aux filtres.</p>}
        </div>
      </section>}

      {stage === "characters" && <section className="rounded-2xl border border-slate-300 bg-white p-4 shadow-sm sm:p-7" aria-labelledby="teacher-characters-heading">
        <h2 id="teacher-characters-heading" className="text-2xl font-bold text-slate-950">Choisir les personnages</h2>
        <p className="mt-2 text-slate-700">Cochez les personnages que les élèves pourront incarner. Cliquez sur leur portrait ou leur nom pour lire leur description.</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-blue-100 px-4 py-2 font-bold text-blue-950" data-testid="teacher-character-counter">{choices.characterIds.length} / {characters.length} cochés</span>
          <button type="button" className="min-h-10 rounded-lg border border-slate-400 bg-white px-3 py-2 font-bold text-blue-900" onClick={() => update({ characterIds: characters.map(({ id }) => id) })}>Tout sélectionner</button>
          <button type="button" className="min-h-10 rounded-lg border border-slate-400 bg-white px-3 py-2 font-bold text-slate-800" onClick={() => update({ characterIds: [] })}>Tout décocher</button>
        </div>
        <div className="mt-4 grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {characters.map((character) => {
            const biography = getPublicBiographyV2(character.id);
            const checked = choices.characterIds.includes(character.id);
            const expanded = openedCharacterId === character.id;
            return <article key={character.id} data-teacher-character={character.id}
              className={`min-w-0 overflow-hidden rounded-lg border ${checked ? "border-teal-600 bg-teal-50" : "border-slate-300 bg-white"}`}>
              <div className="flex items-start gap-2 p-2.5">
                <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-teal-700" checked={checked}
                  aria-label={`Choisir ${character.name}`} onChange={() => toggleCharacter(character.id)} data-character-checkbox={character.id} />
                <button type="button" onClick={() => setOpenedCharacterId(expanded ? null : character.id)}
                  data-character-detail={character.id} aria-expanded={expanded} aria-controls={`teacher-character-profile-${character.id}`}
                  className="flex min-w-0 flex-1 items-start gap-3 rounded text-left hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-700">
                  <img src={biography.image} alt={biography.portraitAlt} width="600" height="800" loading="lazy"
                    className="h-auto w-20 shrink-0 rounded-md border border-slate-200 object-contain sm:w-24" />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-bold text-blue-950"><span aria-hidden="true">{expanded ? "▾ " : "▸ "}</span>{character.name}</h3>
                    <p className="text-xs text-slate-600">{character.age} ans · {character.schoolLevel}</p>
                    <ul className="mt-1 space-y-0.5 text-sm text-slate-800" aria-label="Caractéristiques du personnage">
                      {getCharacterPublicTagsV2(character.id).map((tag) => <li key={tag}>{tag}</li>)}
                    </ul>
                  </div>
                </button>
              </div>
              {expanded && <div id={`teacher-character-profile-${character.id}`} data-testid="teacher-character-profile"
                className="border-t border-slate-200 bg-blue-50 p-3 text-sm text-slate-800">
                <h4 className="mb-1 font-bold text-blue-950">Présentation de {character.name}</h4>
                <p className="whitespace-pre-line leading-relaxed">{biography.shortDescription}</p>
              </div>}
            </article>;
          })}
        </div>
        {choices.characterIds.length === 0 && <p className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-950">Choisissez au moins un personnage pour créer votre lien.</p>}
        <div className="mt-6 flex flex-wrap justify-between gap-3 border-t border-slate-200 pt-5">
          <button type="button" onClick={() => changeStage("situations")} className="min-h-12 rounded-lg border border-slate-400 bg-white px-4 py-3 font-bold text-blue-900">← Retour aux situations</button>
          <button type="button" onClick={() => changeStage("share")} className="min-h-12 rounded-lg bg-blue-700 px-5 py-3 font-bold text-white hover:bg-blue-800">Suivant : vérifier et partager →</button>
        </div>
      </section>}

      {stage === "share" && <section className="rounded-2xl border border-slate-300 bg-white p-4 shadow-sm sm:p-7" aria-labelledby="teacher-share-heading">
        <h2 id="teacher-share-heading" className="text-2xl font-bold text-slate-950">Vérifier et partager ma séance</h2>
        <p className="mt-2 text-slate-700">Vérifiez votre sélection. Cliquez sur un titre ou un prénom pour consulter la fiche correspondante, sans modifier votre séance.</p>
        <div className="mt-3 rounded-lg border border-slate-300 bg-slate-50 p-3">
          <label htmlFor="teacher-session-title" className="block text-sm font-bold text-slate-950">Nom de la séance (facultatif)</label>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input id="teacher-session-title" type="text" maxLength={80} value={titles[gallery]}
              onChange={event => { setTitles(before => ({ ...before, [gallery]: event.target.value })); setCopied(null); }}
              placeholder="Ex. EVARS — Seconde" className="w-full min-w-0 basis-full rounded-md border border-slate-400 bg-white px-3 py-2 text-base sm:w-auto sm:flex-1 sm:basis-auto sm:text-sm" />
            <button type="button" disabled={!done || !titles[gallery].trim()} onClick={() => saveCurrent()} className="rounded-md bg-blue-700 px-3 py-2 text-sm font-bold text-white disabled:opacity-50">{savedIds[gallery] ? "Enregistrer les modifications" : "Enregistrer ma séance"}</button>
            {savedIds[gallery] && <button type="button" disabled={!done || !titles[gallery].trim()} onClick={() => saveCurrent(true)} className="rounded-md border border-blue-700 px-3 py-2 text-sm font-semibold text-blue-900 disabled:opacity-50">Enregistrer une copie</button>}
          </div>
          <p className="mt-1 text-xs text-slate-600">Le nom est inclus dans le lien enseignant, pas dans le lien élève. Évitez les noms d’élèves ou les données personnelles. L’enregistrement est facultatif.</p>
        </div>
        <div className="mt-4 grid items-start gap-3 lg:grid-cols-2">
          <div className="rounded-lg border border-slate-300 bg-slate-50 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-slate-950">Situations ({count})</h3>
              <button type="button" className="text-sm font-bold text-blue-900 underline" onClick={() => changeStage("situations")}>Modifier les situations</button>
            </div>
            <ol className="mt-2 divide-y divide-slate-200 text-sm text-slate-800">{choices.situationIds.map((id, index) => {
              const situation = situations.find((entry) => entry.id === id);
              if (!situation) return null;
              const illustration = getSituationIllustrationV2(id);
              return <li key={id} className="py-1" data-recap-situation={id}>
                <details>
                  <summary className="cursor-pointer rounded px-1 py-1 font-semibold text-blue-950 hover:bg-blue-100">
                    <span className="mr-1 text-xs font-normal text-slate-600">{index + 1}. {id}</span> {situation.title}
                  </summary>
                  <div className="space-y-2 rounded-md border border-blue-100 bg-white p-3">
                    {illustration && <img src={illustration.source} alt={illustration.alt} loading="lazy" className="h-auto w-full max-w-[280px] rounded-md border border-slate-200" />}
                    <p className="text-xs font-semibold text-slate-600">{FAMILY_NAMES[situation.modeId]}{situation.protective ? " · Protectrice" : ""}</p>
                    <p className="whitespace-pre-line leading-relaxed">{situation.playerText}</p>
                    {situation.question && <p><strong>Question :</strong> {situation.question}</p>}
                    <p><strong>Mécanisme :</strong> {situation.mechanism}</p>
                    {situation.interpretation && <p><strong>Interprétation :</strong> {situation.interpretation}</p>}
                    {situation.vigilance && <p className="text-amber-950"><strong>Point de vigilance :</strong> {situation.vigilance}</p>}
                  </div>
                </details>
              </li>;
            })}</ol>
            {count === 0 && <p className="mt-2 text-sm text-slate-700">Aucune situation choisie.</p>}
          </div>
          <div className="rounded-lg border border-slate-300 bg-slate-50 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-slate-950">Personnages ({choices.characterIds.length})</h3>
              <button type="button" className="text-sm font-bold text-blue-900 underline" onClick={() => changeStage("characters")}>Modifier les personnages</button>
            </div>
            <div className="mt-2 space-y-1">
              {choices.characterIds.map((id) => {
                const character = characters.find((entry) => entry.id === id);
                if (!character) return null;
                const biography = getPublicBiographyV2(id);
                return <details key={id} data-recap-character={id} className="rounded-md border border-slate-200 bg-white">
                  <summary className="cursor-pointer px-2 py-1.5 hover:bg-blue-50">
                    <span className="inline-flex max-w-[calc(100%-1rem)] items-center gap-2 align-middle">
                      <img src={biography.image} alt="" width="600" height="800" loading="lazy" className="h-14 w-11 shrink-0 rounded object-contain" />
                      <span className="min-w-0"><strong className="block text-sm text-blue-950">{character.name}</strong>
                        <span className="block text-xs text-slate-600">{character.age} ans · {character.schoolLevel}</span>
                        <span className="block text-xs text-slate-700">{getCharacterPublicTagsV2(id).join(" · ")}</span></span>
                    </span>
                  </summary>
                  <p className="whitespace-pre-line border-t border-slate-200 bg-blue-50 p-3 text-sm leading-relaxed text-slate-800">{biography.shortDescription}</p>
                </details>;
              })}
              {choices.characterIds.length === 0 && <p className="text-sm text-slate-700">Aucun personnage choisi.</p>}
            </div>
          </div>
        </div>
        {count > 0 && <div className="mt-5 rounded-xl border border-slate-300 bg-white p-4">
          <h3 className="font-bold text-slate-950">Repères pédagogiques <span className="font-normal text-slate-600">(facultatifs)</span></h3>
          <p className="mt-2 text-sm text-slate-700">{protectedCount} situation{protectedCount > 1 ? "s" : ""} protectrice{protectedCount > 1 ? "s" : ""} sur {count}.</p>
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer font-semibold text-blue-900">Voir les équilibres et points de vigilance</summary>
            <div className="mt-3 space-y-2 text-slate-800">
              <p>{Object.entries(review.byFamily).filter(([, total]) => total > 0).map(([key, total]) => `${FAMILY_NAMES[key]} : ${total}`).join(" · ")}</p>
              {review.warnings.length ? <ul className="list-disc space-y-1 pl-5">{review.warnings.map((warning, index) => <li key={index}>{warning}</li>)}</ul> : <p>Aucun écart relevé avec les principaux critères du tirage habituel.</p>}
              <p className="text-slate-600">Ces points sont indicatifs et ne limitent pas votre liberté de choix. Ils ne constituent pas une validation par âge ou niveau scolaire.</p>
            </div>
          </details>
        </div>}
        {!done && <p className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950" role="status">
          <strong>Séance incomplète.</strong> Il faut au moins une situation et un personnage.
          Actuellement : {count} situation{count > 1 ? "s" : ""} et {choices.characterIds.length} personnage{choices.characterIds.length > 1 ? "s" : ""}. Revenez aux étapes précédentes pour compléter vos choix.
        </p>}
        {done && <div className="mt-5 rounded-xl border-2 border-teal-500 bg-teal-50 p-5">
          <h3 className="text-xl font-bold text-teal-950">✓ Votre séance est prête</h3>
          <p className="mt-2 text-slate-700">Le lien élève lance la partie avec vos {count} situation{count > 1 ? "s" : ""} et les personnages choisis. Aucun compte n'est nécessaire.</p>
          <label htmlFor="teacher-session-url" className="mb-1 mt-4 block font-bold text-slate-900">Lien élève</label>
          <input id="teacher-session-url" type="text" readOnly value={link} onFocus={(e) => e.currentTarget.select()} className="w-full rounded-lg border border-teal-500 bg-white p-3 text-sm text-slate-900" />
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" onClick={() => copy("student")} className="min-h-11 rounded-lg bg-blue-700 px-5 py-3 font-bold text-white">{copied === "student" ? "Lien copié ✓" : "Copier le lien élève"}</button>
            <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-lg border border-blue-700 bg-white px-4 py-3 font-bold text-blue-900">Tester la séance ↗</a>
          </div>
          <div className="mt-4 rounded-lg border border-blue-300 bg-white p-3" data-testid="teacher-reopen-link">
            <h4 className="font-bold text-blue-950">Lien enseignant — conserver et modifier ma séance</h4>
            <p className="mt-1 text-sm text-slate-700">Gardez ce lien dans vos favoris ou dans vos documents. Il permet de retrouver les situations et personnages choisis, puis de modifier votre séance. Une modification génère de nouveaux liens ; le lien élève déjà diffusé reste inchangé.</p>
            <label htmlFor="teacher-edit-url" className="mb-1 mt-3 block text-sm font-semibold text-slate-900">Lien de modification (enseignant)</label>
            <input id="teacher-edit-url" type="text" value={editLink} readOnly onFocus={(e) => e.currentTarget.select()} className="w-full rounded-lg border border-slate-400 bg-white p-3 text-sm" />
            <button type="button" onClick={() => copy("teacher")} className="mt-2 min-h-10 rounded-lg border border-blue-700 bg-white px-4 py-2 font-bold text-blue-900">{copied === "teacher" ? "Lien de modification copié ✓" : "Copier le lien enseignant"}</button>
          </div>
          <StudentSessionQr link={link} />
          {(window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost" || window.location.hostname.endsWith(".ts.net") || window.location.hostname.startsWith("172.17.") || window.location.hostname.endsWith(".app.github.dev")) && <p className="mt-4 text-sm text-amber-900"><strong>Prévisualisation privée :</strong> ce lien et ce QR code servent aux tests. Les élèves ne pourront les utiliser que depuis un réseau autorisé, tant que cette version n’est pas publiée sur une adresse accessible.</p>}
        </div>}
        <button type="button" onClick={() => changeStage("situations")} className="mt-5 min-h-11 rounded-lg border border-slate-400 px-4 py-2 font-bold text-blue-900">← Revenir à ma sélection</button>
      </section>}
    </div>
  </AppBackground>;
}
