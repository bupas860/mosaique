import type { GameMode, GameModeId } from "../types/gameMode";

export const DEFAULT_GAME_MODE_ID: GameModeId = "discovery";

const modes: GameMode[] = [
  { id: "discovery", title: "Découverte", description: "Pour une première partie : explorez plusieurs types d’obstacles dans la vie quotidienne.", order: 1, available: true, recommended: true, recommendedLabel: "Recommandé pour découvrir l’activité", situationBankId: "discovery" },
  { id: "visible-obstacles", title: "Obstacles visibles", description: "Repérez les insultes, les refus et les exclusions que l’on peut observer directement.", order: 2, available: true, situationBankId: "visible-obstacles" },
  { id: "ordinary-norms", title: "Normes ordinaires", description: "Observez comment des règles ou habitudes peuvent mettre certaines personnes en difficulté, même sans intention de les exclure.", order: 3, available: true, situationBankId: "ordinary-norms" },
  { id: "invisible-effects", title: "Effets invisibles", description: "Explorez les obstacles moins visibles : ne pas se sentir représenté, craindre une réaction ou renoncer à s’exprimer.", order: 4, available: true, situationBankId: "invisible-effects" },
  { id: "intersectionalities", title: "Intersectionnalités", description: "Explorez comment plusieurs facteurs, comme le genre, le handicap ou la précarité, peuvent se combiner et créer des obstacles particuliers.", order: 5, available: true, situationBankId: "intersectionalities" },
];

export const gameModes = [...modes].sort((left, right) => left.order - right.order);
