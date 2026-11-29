import summariesJson from "../data/public/publicCharacterSummaries.generated.json";
import { getCharacterPublicTagsV2 } from "../data/v2/characterPublicTagsV2";
import { normalizedRuntimeBanksV2 } from "../data/v2/allModesRuntimeV2";
import { personalizePlayerText } from "../utils/personalizePlayerText";
import type { GameCharacterV2, ChoiceHistoryEntryV2 } from "../types/choiceHistory";
import type { RuntimeSituationV2 } from "../types/runtimeV2";

interface Props {
  character: GameCharacterV2;
  situations: readonly RuntimeSituationV2[];
  history: readonly ChoiceHistoryEntryV2[];
  isSelected: boolean;
}
export default function CharacterJourneyRecap({ character, situations, history, isSelected }: Props) {
  const biography = summariesJson.summaries.find(({ id }) => id === character.id);
  const stepCount = (n: number) => `${n} pas`;
  const totalProposed = situations.reduce((sum, situation) => sum + Number(situation.movements[character.id] === "advance"), 0);
  const totalActual = history.reduce((sum, entry) => sum + Number(entry.playerDecision === "advance"), 0);
  let proposed = 0;
  let actual = 0;
  return <div className="mt-3 space-y-3" data-character-journey={character.id}>
    <p className="font-medium">{getCharacterPublicTagsV2(character.id).join(" · ")}</p>
    <p className="whitespace-pre-line leading-relaxed">{biography?.shortDescription ?? ""}</p>
    <details className="rounded-md border border-slate-300">
      <summary className="cursor-pointer rounded-md bg-slate-100 px-3 py-2 font-bold text-blue-950">Voir le parcours { /^[aeiouyàâéèêëîïôùûü]/i.test(character.name) ? "d’" : "de "}{character.name} ({situations.length} situations)</summary>
      <p className="px-3 pt-2 text-xs text-slate-600">{isSelected ? "Pour chaque situation, votre réponse est comparée à l’interprétation pédagogique proposée. La position cumulée indique le nombre de pas effectués depuis le départ." : "Parcours selon l’interprétation pédagogique proposée, et non selon les réponses d’un autre élève. La position cumulée indique le nombre de pas effectués depuis le départ."}</p>
      <ol className="divide-y divide-slate-200 px-3">
        {situations.map((situation, index) => {
          const canonical = normalizedRuntimeBanksV2[situation.originMode].situations.find(entry => entry.id === situation.id);
          const feedback = canonical?.feedbacksByCharacter[character.id];
          const decision = situation.movements[character.id];
          proposed += Number(decision === "advance");
          const response = isSelected ? history[index]?.playerDecision : undefined;
          actual += Number(response === "advance");
          if (!decision || !feedback || feedback.decision !== decision) return <li key={situation.id} className="py-2">Explication indisponible pour cette situation.</li>;
          return <li key={situation.id} data-journey-situation={situation.id} className="py-2">
            <details>
              <summary className="cursor-pointer rounded px-1 py-1 hover:bg-blue-50">
                <span className="font-semibold text-blue-950">{index + 1}. {personalizePlayerText(canonical?.title ?? situation.title, character.name)}</span>
                <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs">
                  <span className={decision === "advance" ? "font-bold text-teal-900" : "font-bold text-slate-700"}>{isSelected && "Interprétation proposée : "}{decision === "advance" ? "Avance d’un pas" : "Reste sur place"} · Position cumulée : {stepCount(proposed)}</span>
                  {response && <span>Votre réponse : {response === "advance" ? "avance d’un pas" : "reste sur place"} · Position cumulée : {stepCount(actual)}</span>}
                </span>
              </summary>
              <div className="mt-1 rounded bg-blue-50 p-2 leading-relaxed">
                <p className="font-semibold">Pourquoi pour {character.name} ?</p>
                <p data-journey-explanation>{personalizePlayerText(feedback.explanation, character.name)}</p>
              </div>
            </details>
          </li>;
        })}
      </ol>
      <div className="border-t border-slate-300 bg-slate-50 px-3 py-3 text-sm" data-journey-total>
        {isSelected ? <>
          <p className="font-semibold">Vos réponses : {stepCount(totalActual)} sur {situations.length} possibles.</p>
          <p>Interprétation proposée : {stepCount(totalProposed)} sur {situations.length} possibles.</p>
        </> : <p className="font-semibold">{character.name} a avancé de {stepCount(totalProposed)} sur {situations.length} possibles.</p>}
      </div>
    </details>
  </div>;
}
