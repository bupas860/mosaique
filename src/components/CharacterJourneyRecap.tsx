import { useState } from "react";
import summariesJson from "../data/public/publicCharacterSummaries.generated.json";
import { normalizedRuntimeBanksV2 } from "../data/v2/allModesRuntimeV2";
import { getSituationIllustrationV2 } from "../data/v2/situationIllustrationsV2";
import { getRevealedSituationFamilyLabel, type ActiveGameModeIdV2 } from "../data/v2/activeModesRuntimeV2";
import { personalizePlayerText } from "../utils/personalizePlayerText";
import type { GameCharacterV2, ChoiceHistoryEntryV2 } from "../types/choiceHistory";
import type { EditorialCharacterIdV2 } from "../types/editorialV2";
import type { RuntimeSituationV2 } from "../types/runtimeV2";
import CharacterPortrait from "./CharacterPortrait";
import CharacterPublicTags from "./CharacterPublicTags";
import Illustration from "./Illustration";
import InterpretationComparison from "./InterpretationComparison";

interface Props {
  personalOnly?: boolean;
  onReturn?: () => void;
  characters: readonly GameCharacterV2[];
  situations: readonly RuntimeSituationV2[];
  history: readonly ChoiceHistoryEntryV2[];
  selectedCharacterId: EditorialCharacterIdV2;
  selectedModeId: ActiveGameModeIdV2;
  viewedCharacterId: EditorialCharacterIdV2;
  onCharacterChange: (id: EditorialCharacterIdV2) => void;
  mode: "character" | "situation";
  onModeChange: (mode: "character" | "situation") => void;
}
const step = (decision: string | undefined) => Number(decision === "advance");
const movement = (decision: string) => decision === "advance" ? "Avance d’un pas" : "Reste sur place";
const namedMovement = (name: string, decision: string) => name + (decision === "advance" ? " avance" : " reste sur place");

export default function CharacterJourneyRecap({ personalOnly = false, onReturn, characters, situations, history, selectedCharacterId, selectedModeId, viewedCharacterId, onCharacterChange, mode, onModeChange }: Props) {
  const [openRecap, setOpenRecap] = useState<number>();
  const [viewedSituationIndex, setViewedSituationIndex] = useState(0);
  const character = characters.find(c => c.id === (personalOnly ? selectedCharacterId : viewedCharacterId)) ?? characters[0];
  const playedCharacter = characters.find(c => c.id === selectedCharacterId) ?? character;
  const biography = summariesJson.summaries.find(c => c.id === character.id);
  const isSelected = character.id === selectedCharacterId;
  const historyById = new Map(history.map(entry => [entry.situationId, entry]));
  const total = (id: EditorialCharacterIdV2, index = situations.length - 1) => situations.slice(0, index + 1).reduce((sum, s) => sum + step(s.movements[id]), 0);
  const actual = (index = situations.length - 1) => situations.slice(0, index + 1).reduce((sum, s) => sum + step(historyById.get(s.id)?.playerDecision), 0);
  const situation = situations[viewedSituationIndex];
  const personalize = (value: string, c: GameCharacterV2) => personalizePlayerText(value, c.name);
  function scene(s: RuntimeSituationV2, c: GameCharacterV2, comparison = false) {
    const illustration = getSituationIllustrationV2(s.id);
    return <div data-debrief-scene={s.id} className="grid items-start gap-4 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
      <Illustration type="situation" id={s.id} source={illustration?.source ?? null} alt={illustration?.alt ?? "Illustration de la situation"} fallbackLabel="Illustration indisponible" className="w-full rounded-lg border border-slate-300" imageClassName="object-contain" />
      <div className="min-w-0 space-y-3">
        <h4 className="font-bold text-blue-950">Situation</h4>
        <p className="whitespace-pre-line">{personalize(s.text, c)}</p>
        <p className="font-semibold">{comparison ? "Pour chaque personnage, y a-t-il un obstacle lié au mécanisme étudié ?" : "Pour " + c.name + ", y a-t-il un obstacle lié au mécanisme étudié ?"}</p>
        {comparison && s.text.includes("[Prénom]") && <p className="text-sm text-slate-600">Texte affiché tel qu’il a été présenté à {playedCharacter.name} pendant la partie.</p>}
      </div>
    </div>;
  }
  function explanation(s: RuntimeSituationV2, c: GameCharacterV2) {
    const feedback = normalizedRuntimeBanksV2[s.originMode].situations.find(entry => entry.id === s.id)?.feedbacksByCharacter[c.id];
    const decision = s.movements[c.id];
    return <div className="rounded-md bg-blue-50 p-3 leading-relaxed">
      <h4 className="font-bold">Pourquoi pour {c.name} ?</h4>
      <p data-journey-explanation>{feedback && feedback.decision === decision ? personalize(feedback.explanation, c) : "Explication indisponible pour cette situation."}</p>
    </div>;
  }
  function pedagogy(s: RuntimeSituationV2, c: GameCharacterV2) {
    const focal = getRevealedSituationFamilyLabel(selectedModeId, s.originMode);
    return <div className="space-y-2 border-t border-slate-200 pt-3">
      {focal && <p><strong>Focale :</strong> {focal}</p>}
      <section><h4>Mécanisme en jeu</h4><p>{personalize(s.mechanism, c)}</p></section>
      {s.interpretation && <section><h4>Interprétation pédagogique</h4><p>{personalize(s.interpretation, c)}</p></section>}
      {s.vigilance && <section><h4>Point de vigilance</h4><p>{personalize(s.vigilance, c)}</p></section>}
      {s.intersectionalTest && <section><h4>Test intersectionnel</h4><p>{personalize(s.intersectionalTest, c)}</p></section>}
    </div>;
  }
  function personalComparison(s: RuntimeSituationV2) {
    const entry = historyById.get(s.id);
    return entry && <InterpretationComparison id={`debrief-comparison-${s.id}`} isCoherent={entry.matchesProposedInterpretation} playerMovement={namedMovement(playedCharacter.name, entry.playerDecision)} proposedMovement={namedMovement(playedCharacter.name, entry.proposedDecision)} />;
  }
  const tabClass = (active: boolean) => `rounded-lg border px-4 py-2 font-bold ${active ? "border-blue-700 bg-blue-700 text-white" : "border-slate-300 bg-white text-blue-950 hover:bg-blue-50"}`;
  return <section id="game-debrief" className="game-summary__recap app-surface rounded-xl border border-slate-300 p-3 sm:p-5" aria-labelledby="game-summary-recap-title">
    {onReturn && <button type="button" onClick={onReturn} className="mb-4 rounded-lg border border-slate-400 bg-white px-4 py-2 font-semibold text-blue-900 hover:bg-blue-50">← Retour au bilan de ma partie</button>}
    {personalOnly ? <h2 id="game-summary-recap-title" tabIndex={-1}>Récapitulatif de vos réponses</h2> : <h1 id="game-summary-recap-title" tabIndex={-1} className="text-2xl font-bold text-blue-950">Comprendre les parcours</h1>}
    {!personalOnly && <><p className="mt-2 text-slate-700">Comparez les situations proposées : quels obstacles sont communs, lesquels dépendent du contexte et quels soutiens sont possibles ? Avancer ne signifie pas que toutes les difficultés disparaissent ; rester ne mesure pas la souffrance.</p>
    <div role="group" aria-label="Mode de consultation du bilan" className="mt-4 flex flex-wrap gap-2">
      <button type="button" aria-pressed={mode === "character"} className={tabClass(mode === "character")} onClick={() => onModeChange("character")}>Par personnage</button>
      <button type="button" aria-pressed={mode === "situation"} className={tabClass(mode === "situation")} onClick={() => onModeChange("situation")}>Par situation</button>
    </div></>}
    {personalOnly || mode === "character" ? <div className="mt-4" data-character-journey={character.id}>
      {!personalOnly && <><div role="group" aria-label="Choisir le personnage à consulter" className="flex flex-wrap gap-2">
        {characters.map(c => <button key={c.id} type="button" data-debrief-character={c.id} aria-pressed={character.id === c.id} onClick={() => onCharacterChange(c.id)} className={`flex min-w-0 items-center gap-2 rounded-lg border p-2 text-left text-sm ${character.id === c.id ? "border-blue-700 bg-blue-100 ring-1 ring-blue-700" : "border-slate-300 bg-white hover:bg-blue-50"}`}>
          <CharacterPortrait characterId={c.id} characterName={c.name} image={c.image} accentColor={c.accentColor} size="progress" decorative className="h-9 w-9 shrink-0" />
          <span><strong>{c.name}</strong>{c.id === selectedCharacterId && <span className="block text-xs">Votre personnage</span>}</span>
        </button>)}
      </div>
      <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3">
        <h3 className="text-lg font-bold text-blue-950">Parcours {/^[aeiouyàâéèêëîïôùûü]/i.test(character.name) ? "d’" : "de "}{character.name}</h3>
        <CharacterPublicTags characterId={character.id} className="mt-2" />
        <p className="mt-2 text-sm leading-relaxed">{biography?.shortDescription}</p>
        <div className="mt-3 font-semibold" data-journey-total>{isSelected && <p>Vos réponses : {actual()} pas sur {situations.length} possibles.</p>}<p>Interprétation proposée : {total(character.id)} pas sur {situations.length} possibles.</p></div>
        <p className="mt-2 text-xs text-slate-600">La position cumulée indique les pas effectués depuis le départ. {isSelected ? "Vos réponses sont distinguées de l’interprétation proposée." : "Ce parcours correspond à l’interprétation pédagogique, pas aux réponses d’un autre élève."}</p>
      </div></>}
      <ol>{situations.map((s, index) => {
        const entry = historyById.get(s.id);
        const decision = s.movements[character.id];
        const open = openRecap === index;
        return <li key={s.id} data-journey-situation={s.id} className={`summary-detail ${open ? "summary-detail--open" : ""}`}>
          <h3><button type="button" id={`summary-recap-button-${index + 1}`} aria-expanded={open} aria-controls={`summary-recap-panel-${index + 1}`} onClick={() => setOpenRecap(current => current === index ? undefined : index)}>
            <span className="min-w-0"><span className="block">{index + 1}. {personalize(s.title, character)}</span>
              <span className="mt-1 block text-xs font-semibold text-slate-700">{isSelected && "Interprétation proposée : "}{decision ? movement(decision) : "Non renseigné"} · Position cumulée : {total(character.id,index)} pas</span>
              {isSelected && entry && <span className="mt-1 block text-xs font-normal">Votre réponse : {movement(entry.playerDecision)} · Position cumulée : {actual(index)} pas</span>}
            </span>
            {isSelected && entry && <span className={entry.matchesProposedInterpretation ? "summary-status summary-status--concordant" : "summary-status summary-status--different"}>{entry.matchesProposedInterpretation ? "Lecture concordante" : "Lecture différente"}</span>}
          </button></h3>
          <div role="region" id={`summary-recap-panel-${index + 1}`} aria-labelledby={`summary-recap-button-${index + 1}`} hidden={!open} className="summary-detail__panel">
            {open && <>{scene(s,character)}{isSelected && personalComparison(s)}{explanation(s,character)}{pedagogy(s,character)}</>}
          </div>
        </li>;
      })}</ol>
    </div> : <div className="mt-4 space-y-4" data-debrief-by-situation>
      <label htmlFor="debrief-situation-select" className="block font-bold text-blue-950">Choisir une situation</label>
      <select id="debrief-situation-select" value={viewedSituationIndex} onChange={e => setViewedSituationIndex(Number(e.target.value))} className="w-full rounded-lg border border-slate-400 bg-white p-3">
        {situations.map((s,index) => <option key={s.id} value={index}>{index+1}. {personalize(s.title,playedCharacter)}</option>)}
      </select>
      {situation && <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={viewedSituationIndex===0} onClick={()=>setViewedSituationIndex(i=>i-1)} className="rounded border border-slate-300 bg-white px-3 py-2 disabled:opacity-40">← Précédente</button>
          <button type="button" disabled={viewedSituationIndex===situations.length-1} onClick={()=>setViewedSituationIndex(i=>i+1)} className="rounded border border-slate-300 bg-white px-3 py-2 disabled:opacity-40">Suivante →</button>
        </div>
        <div className="rounded-lg border border-slate-300 bg-white p-4 space-y-3">
          <h3 className="text-xl font-bold text-blue-950">{viewedSituationIndex+1}. {personalize(situation.title,playedCharacter)}</h3>
          {scene(situation,playedCharacter,true)}
        </div>
        <h3 className="text-lg font-bold text-blue-950">Comment les personnages vivent-ils cette situation ?</h3>
        <aside aria-label="Échanges en groupe" className="rounded-lg border border-teal-300 bg-teal-50 p-4 text-slate-800">
          <h4 className="font-bold">À discuter ensemble</h4>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-relaxed">
            <li>Comparez deux personnages : quel élément de la situation explique une différence ?</li>
            <li>Écoutez et reformulez l’argument d’un autre groupe. Une autre interprétation est-elle possible ?</li>
            <li>Quel soutien ou changement dans l’environnement pourrait réduire un obstacle ? Qui pourrait agir ?</li>
          </ol>
          <p className="mt-2 text-sm">Les explications sont des hypothèses de simulation, pas des prédictions sur des personnes réelles.</p>
        </aside>
        <div className="grid items-start gap-3 md:grid-cols-2">{characters.map(c => {
          const decision = situation.movements[c.id];
          return <article key={c.id} data-debrief-comparison-character={c.id} className="min-w-0 rounded-lg border border-slate-300 bg-white p-3 space-y-2">
            <div className="flex items-center gap-3">
              <CharacterPortrait characterId={c.id} characterName={c.name} image={c.image} accentColor={c.accentColor} size="card" decorative className="w-14 shrink-0" />
              <div className="min-w-0"><h4 className="font-bold">{c.name}{c.id===selectedCharacterId && " — Votre personnage"}</h4>
                <p className="font-semibold text-blue-950">{decision ? movement(decision) : "Non renseigné"}</p><p className="text-xs">Position cumulée : {total(c.id,viewedSituationIndex)} pas (interprétation proposée)</p></div>
            </div>
            {c.id===selectedCharacterId && personalComparison(situation)}
            {explanation(situation,c)}
          </article>;
        })}</div>
        <div className="summary-detail__panel rounded-lg border border-slate-300">{pedagogy(situation,playedCharacter)}</div>
      </div>}
    </div>}
  </section>;
}
