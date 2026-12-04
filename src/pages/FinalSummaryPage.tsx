import { useEffect, useState } from "react";
import AppBackground from "../components/AppBackground";
import Button from "../components/Button";
import CharacterInformation from "../components/CharacterInformation";
import CharacterPortrait from "../components/CharacterPortrait";
import PrivilegeMargin from "../components/PrivilegeMargin";
import CharacterJourneyRecap from "../components/CharacterJourneyRecap";
import { movementDecisionToStep } from "../data/v2";
import { getRevealedSituationFamilyLabel, summarizeDiscoveryChoices, type ActiveGameModeIdV2 } from "../data/v2/activeModesRuntimeV2";
import type { EditorialCharacterIdV2 } from "../types/editorialV2";
import type { ChoiceHistoryEntryV2, GameCharacterV2 } from "../types/choiceHistory";
import type { RuntimeSituationV2 } from "../types/runtimeV2";
import { personalizePlayerText } from "../utils/personalizePlayerText";

interface Props { teacherSession?: boolean; characters: readonly GameCharacterV2[]; initialCharacters: readonly GameCharacterV2[]; playedSituations: readonly RuntimeSituationV2[]; choiceHistory: readonly ChoiceHistoryEntryV2[]; selectedCharacterId: EditorialCharacterIdV2; selectedModeId: ActiveGameModeIdV2; onRestart: () => void; onChooseAnotherCharacter: () => void; onBackHome: () => void; backHomeLabel: string; }
const movement = (name: string, decision: "advance" | "stay") => `${name} ${decision === "advance" ? "avance" : "reste sur place"}`;
const modeLabels: Readonly<Record<ActiveGameModeIdV2, string>> = { discovery: "Découverte", "visible-obstacles": "Obstacles visibles", "ordinary-norms": "Normes ordinaires", "invisible-effects": "Effets invisibles", intersectionalities: "Intersectionnalités" };

export default function FinalSummaryPage({ teacherSession = false, characters, initialCharacters, playedSituations, choiceHistory, selectedCharacterId, selectedModeId, onRestart, onChooseAnotherCharacter, onBackHome, backHomeLabel }: Props) {
  const [selectedStep, setSelectedStep] = useState(0);
  const [advanced, setAdvanced] = useState(false);
  const [viewedCharacterId, setViewedCharacterId] = useState(selectedCharacterId);
  const [debriefMode, setDebriefMode] = useState<"character" | "situation">("character");
  const selectedCharacter = initialCharacters.find(({ id }) => id === selectedCharacterId);
  const name = selectedCharacter?.name ?? "Le personnage";
  const situationById = Object.fromEntries(playedSituations.map((situation) => [situation.id, situation]));
  const proposedPositions = Object.fromEntries(initialCharacters.map((character) => [character.id, playedSituations.reduce((position, situation) => {
    const decision = situation.movements[character.id];
    if (!decision) throw new Error(`Décision proposée absente : ${situation.id}/${character.id}`);
    return position + movementDecisionToStep(decision);
  }, 0)]));
  const concordanceCount = choiceHistory.filter(({ matchesProposedInterpretation }) => matchesProposedInterpretation).length;
  const calculatedFocalSummary = summarizeDiscoveryChoices(selectedModeId, choiceHistory);
  const focalSummary = calculatedFocalSummary.length > 0 ? calculatedFocalSummary : [{ originMode: selectedModeId, label: modeLabels[selectedModeId], concordances: concordanceCount, total: choiceHistory.length }];
  const selectedEntry = choiceHistory[selectedStep];
  const selectedSituation = selectedEntry ? situationById[selectedEntry.situationId] : undefined;
  const selectedFocal = selectedEntry && selectedSituation ? getRevealedSituationFamilyLabel(selectedModeId, selectedSituation.originMode) : undefined;
  const positionAfterSelectedStep = choiceHistory.slice(0, selectedStep + 1).reduce((position, entry) => position + movementDecisionToStep(entry.playerDecision), 0);

  useEffect(() => { const title = document.querySelector<HTMLElement>(".game-summary h1"); title?.setAttribute("tabindex", "-1"); title?.focus({ preventScroll: true }); }, []);

  function openCharacterJourney(id: EditorialCharacterIdV2) {
    setAdvanced(true);
    setViewedCharacterId(id);
    setDebriefMode("character");
    requestAnimationFrame(() => {
      const title = document.getElementById("game-summary-recap-title");
      title?.focus({ preventScroll: true });
      title?.scrollIntoView({ block: "start" });
    });
  }

  function returnToPersonalSummary() {
    setAdvanced(false);
    requestAnimationFrame(() => {
      const button = document.getElementById("open-advanced-debrief");
      button?.focus({ preventScroll: true });
      button?.scrollIntoView({ block: "center" });
    });
  }

  return <AppBackground as="main" className="summary-background game-summary" style={{ "--character-accent": selectedCharacter?.accentColor } as React.CSSProperties}><div className="game-summary__inner">
    {!advanced && <><header className="game-summary__header"><h1>Bilan de votre parcours</h1><p>Ce bilan propose de revenir sur les situations rencontrées et de comparer votre lecture avec l’interprétation proposée.</p>{!teacherSession && <p><strong>Mode :</strong> {modeLabels[selectedModeId]}</p>}
      {selectedCharacter && <div className="app-surface selected-character-card game-summary__character"><CharacterPortrait characterId={selectedCharacter.id} characterName={selectedCharacter.name} image={selectedCharacter.image} accentColor={selectedCharacter.accentColor} size="summary" eager /><div><p><strong>{selectedCharacter.name}</strong></p><CharacterInformation character={selectedCharacter} compact /><p>{characters.find(({ id }) => id === selectedCharacterId)?.position ?? 0} pas effectués sur {playedSituations.length}</p></div></div>}
    </header>
    <section className="game-journey" aria-labelledby="game-journey-title"><h2 id="game-journey-title">Votre parcours dans {playedSituations.length} situation{playedSituations.length > 1 ? "s" : ""}</h2><div className="game-journey__steps">{choiceHistory.map((entry, index) => <button key={entry.situationId} type="button" className={entry.matchesProposedInterpretation ? "game-journey__step game-journey__step--concordant" : "game-journey__step game-journey__step--different"} aria-label={`Situation ${index + 1} — ${entry.matchesProposedInterpretation ? "lecture concordante" : "lecture différente"}`} aria-pressed={selectedStep === index} onClick={() => setSelectedStep(index)}>{index + 1}</button>)}</div></section>
    <div className="game-summary__overview">
      <div className="game-summary__walk"><PrivilegeMargin characters={characters} selectedCharacterId={selectedCharacterId} totalExperiences={playedSituations.length} proposedPositions={proposedPositions} className="mb-0" prominent allowCharacterBiographyLink={!teacherSession} onCharacterJourney={openCharacterJourney} /></div>
      <aside className="game-summary__pedagogy" aria-labelledby="game-summary-pedagogy-title"><h2 id="game-summary-pedagogy-title">Votre bilan</h2>
        <section><h3>Comparaison avec l’interprétation proposée</h3><p><strong>{concordanceCount} lectures concordantes</strong> sur {playedSituations.length}.</p><p>Cet indicateur n’est pas une note. Il montre simplement combien de fois votre lecture rejoint l’interprétation proposée dans l’activité.</p></section>
        <section><h3>Lecture par focale</h3><ul>{focalSummary.map((focal) => <li key={focal.originMode}><strong>{focal.label} :</strong> {focal.concordances} concordances sur {focal.total}</li>)}</ul><p>Cette répartition montre les angles d’analyse rencontrés parmi les situations de votre partie.</p></section>
        {selectedEntry && selectedSituation && <section className="game-step-detail" aria-live="polite"><h3>Situation {selectedStep + 1} — {personalizePlayerText(selectedSituation.title, name)}</h3><p><strong>Votre lecture :</strong> {movement(name, selectedEntry.playerDecision)}.</p><p><strong>Interprétation proposée :</strong> {movement(name, selectedEntry.proposedDecision)}.</p>{selectedFocal && <p><strong>Focale :</strong> {selectedFocal}.</p>}<p><strong>Position après cette situation :</strong> {positionAfterSelectedStep} pas.</p></section>}
      </aside>
    </div>
    <section className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4" aria-label="Analyse approfondie facultative">
      <div><h2 className="font-bold text-blue-950">Pour aller plus loin</h2><p className="text-sm text-slate-700">Comparez les parcours de tous les personnages, ou leurs expériences face à une même situation. Discutez des explications et des moyens d’agir.</p></div>
      <button id="open-advanced-debrief" type="button" onClick={() => openCharacterJourney(selectedCharacterId)} className="rounded-lg bg-blue-700 px-4 py-3 font-bold text-white hover:bg-blue-800">Approfondir : comparer les parcours des personnages →</button>
    </section></>}
    <CharacterJourneyRecap key={advanced ? "advanced" : "personal"} personalOnly={!advanced} onReturn={advanced ? returnToPersonalSummary : undefined} characters={initialCharacters} situations={playedSituations} history={choiceHistory} selectedCharacterId={selectedCharacterId} selectedModeId={selectedModeId} viewedCharacterId={viewedCharacterId} onCharacterChange={setViewedCharacterId} mode={debriefMode} onModeChange={setDebriefMode} />
    {!advanced && <div className="game-summary__actions"><Button onClick={onRestart}>Rejouer</Button><Button variant="secondary" onClick={onChooseAnotherCharacter}>Changer de personnage</Button><Button variant="ghost" onClick={onBackHome}>{backHomeLabel}</Button></div>}
  </div></AppBackground>;
}
