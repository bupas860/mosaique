import AppBackground from "../components/AppBackground";
import Button from "../components/Button";
import CharacterPortrait from "../components/CharacterPortrait";
import CharacterPublicTags from "../components/CharacterPublicTags";
import { gameModes } from "../data/gameModes";
import summariesJson from "../data/public/publicCharacterSummaries.generated.json";
import type { EditorialCharacterIdV2 } from "../types/editorialV2";
import type { GameModeId } from "../types/gameMode";
import type { ActivePlayableCharacterV2 } from "../types/runtimeV2";
import { characterBiographyHash } from "../utils/appRoute";

interface Props {
  selectedModeId: GameModeId;
  selectedCharacterId?: EditorialCharacterIdV2;
  characters: readonly ActivePlayableCharacterV2[];
  onSelectMode: (id: GameModeId) => void;
  onSelectCharacter: (id: EditorialCharacterIdV2) => void;
  onStart: () => void;
  teacherSession?: boolean;
}

export default function GamePreparationPage({ selectedModeId, selectedCharacterId, characters, onSelectMode, onSelectCharacter, onStart, teacherSession = false }: Props) {
  const selectedCharacter = characters.find(({ id }) => id === selectedCharacterId);
  const selectedSummary = summariesJson.summaries.find(({ id }) => id === selectedCharacterId);
  return <AppBackground as="main" className="game-preparation">
    <div className="game-preparation__inner">
      <header>
        {!teacherSession && <p><a href="#/" className="app-text-link">Retour à l’accueil</a></p>}
        <h1>{teacherSession ? "Choisissez votre personnage" : "Préparer votre partie"}</h1>
        {teacherSession && <p>Incarnez l’un des personnages proposés pour commencer.</p>}
      </header>
      <section aria-labelledby="game-brief-title" className="mb-6 rounded-xl border border-slate-300 bg-white p-4 text-slate-800 shadow-sm sm:p-6">
        <h2 id="game-brief-title">Avant de commencer</h2>
        <p className="leading-relaxed"><strong>Pourquoi cette activité ?</strong> Pour comprendre pourquoi une même situation peut être plus facile pour certaines personnes que pour d’autres, et réfléchir aux moyens de réduire les discriminations.</p>
        <p className="mt-3 leading-relaxed">{teacherSession ? "Les situations et les personnages ont été sélectionnés pour votre séance." : "En classe, cette activité se déroule avec l’accompagnement d’un enseignant ou d’un personnel éducatif."} Prenez le temps d’échanger pendant la séance et lors du bilan.</p>
        <h3 className="mt-4 font-bold">Comment jouer ?</h3>
        <ol className="mt-2 list-decimal space-y-2 pl-6 leading-relaxed">
          <li>Choisissez un personnage fictif et lisez sa présentation. Vous ne jouez pas votre propre rôle.</li>
          <li>Pour chaque situation, repérez les obstacles liés au mécanisme étudié, communs ou propres au contexte du personnage, et les soutiens possibles. Justifiez votre hypothèse.</li>
          <li>Comparez les parcours des personnages et discutez des explications proposées. Que pourrait-on faire pour améliorer la situation ?</li>
        </ol>
        <p className="mt-4 rounded-lg bg-slate-100 p-3 leading-relaxed"><strong>À retenir :</strong> rester signifie qu’un obstacle lié à la situation étudiée est identifié ; avancer signifie que cet obstacle n’est pas retenu ou qu’une protection pertinente est représentée. Avancer ne signifie pas que toutes les difficultés disparaissent. Ils ne constituent ni une note ni un classement des personnes. Plusieurs interprétations peuvent être discutées. Vous n’avez pas à révéler d’informations sur votre vie privée ni à raconter une expérience personnelle.</p>
      </section>
      {!teacherSession && <section aria-labelledby="game-mode-title"><h2 id="game-mode-title">1. Choisissez un mode</h2><p className="leading-relaxed text-slate-700">Pour une première partie, choisissez Découverte. Les autres modes permettent d’approfondir un type de situation.</p>
        <fieldset><legend className="sr-only">Mode de jeu</legend><div className="game-preparation__modes">{gameModes.filter((mode) => !teacherSession || mode.id === selectedModeId).map((mode) => {
          const selected = mode.id === selectedModeId;
          return <label key={mode.id} className={`game-preparation__mode${selected ? " game-preparation__mode--selected" : ""}${mode.available ? "" : " game-preparation__mode--unavailable"}`}><input type="radio" name="game-mode" value={mode.id} checked={selected} disabled={!mode.available || teacherSession} onChange={() => onSelectMode(mode.id)} /><span><strong>{mode.title}</strong><small>{mode.description}</small><small className="font-semibold">{mode.id === "discovery" ? 8 : 10} situations</small>{mode.recommended ? <em>★ Recommandé pour découvrir la marche des privilèges</em> : null}{selected ? <b>✓ Sélectionné</b> : null}{!mode.available ? <b>Indisponible</b> : null}</span></label>;
        })}</div></fieldset>
      </section>}
      <section aria-labelledby="game-character-title"><h2 id="game-character-title">{teacherSession ? "Les personnages proposés" : "2. Choisissez votre personnage"}</h2><p>Choisissez le personnage dont vous étudierez le parcours. Lisez sa présentation avant de commencer.</p>
        <div className="game-preparation__character-layout"><fieldset><legend className="sr-only">Personnage incarné</legend><div className="game-preparation__characters">{characters.map((character) => {
          const selected = character.id === selectedCharacterId;
          return <label key={character.id} className={`game-preparation__character${selected ? " game-preparation__character--selected" : ""}`} style={{ "--character-accent": character.accentColor } as React.CSSProperties}><input type="radio" name="game-character" value={character.id} checked={selected} onChange={() => onSelectCharacter(character.id)} /><CharacterPortrait characterId={character.id} characterName={character.name} image={character.image} accentColor={character.accentColor} size="card" decorative /><span><strong>{character.name}</strong><small>{character.age} ans · {character.schoolLevel}</small></span><CharacterPublicTags characterId={character.id} /><b>{selected ? "✓ Personnage sélectionné" : "Sélectionner"}</b></label>;
        })}</div></fieldset>{selectedCharacter && selectedSummary ? <aside className="game-preparation__selected-character" aria-live="polite" aria-atomic="true"><h3>Personnage sélectionné — à lire avant de jouer</h3><div className="game-preparation__selected-profile"><CharacterPortrait characterId={selectedCharacter.id} characterName={selectedCharacter.name} image={selectedCharacter.image} accentColor={selectedCharacter.accentColor} size="summary" /><div><p className="game-preparation__selected-name">{selectedCharacter.name}</p><p>{selectedCharacter.age} ans · {selectedCharacter.schoolLevel}</p><CharacterPublicTags characterId={selectedCharacter.id} /></div></div><p>{selectedSummary.shortDescription}</p><p className="mt-2 text-sm text-slate-700">Repérez un élément de son contexte et une ressource sur laquelle ce personnage pourrait s’appuyer. Sa fiche ne permet pas de prévoir toutes ses réactions.</p>{!teacherSession && <a className="app-text-link" href={characterBiographyHash(selectedCharacter.id, { type: "game-preparation" })}>Découvrir son parcours</a>}</aside> : null}</div>
      </section>
      <div className="game-preparation__action"><Button onClick={onStart} disabled={!selectedCharacterId}>Commencer la partie</Button></div>
    </div>
  </AppBackground>;
}
