// Ending resolver. Interprets data/endings.json. Highest-priority matching
// ending wins. "collapse" fires when 체력 hits 0; "finish" endings are checked
// at the end of the run. DOM-free.

import endingsData from "../data/endings.json";
import type { StatKey } from "./stats";
import type { GameState } from "./state";

type Threshold = { gte?: number; lte?: number };
type EndingCondition = Partial<Record<StatKey | "money", Threshold>> | null;

export type Ending = {
  id: string;
  label: string;
  priority: number;
  trigger: "finish" | "collapse";
  condition: EndingCondition;
  text: string;
};

export const ENDINGS = endingsData as Ending[];

export function getEnding(id: string): Ending | undefined {
  return ENDINGS.find((e) => e.id === id);
}

function value(state: GameState, key: StatKey | "money"): number {
  return key === "money" ? state.player.money : state.player.stats[key];
}

function conditionMet(state: GameState, condition: EndingCondition): boolean {
  if (!condition) return true;
  for (const [key, threshold] of Object.entries(condition)) {
    const v = value(state, key as StatKey | "money");
    if (threshold?.gte !== undefined && v < threshold.gte) return false;
    if (threshold?.lte !== undefined && v > threshold.lte) return false;
  }
  return true;
}

/** Has the character collapsed (체력 <= 0)? */
export function hasCollapsed(state: GameState): boolean {
  return state.player.stats["체력"] <= 0;
}

/** Pick the ending for the given trigger, highest priority first. */
export function resolveEnding(state: GameState, trigger: "finish" | "collapse"): Ending {
  const candidates = ENDINGS.filter((e) => e.trigger === trigger && conditionMet(state, e.condition)).sort(
    (a, b) => b.priority - a.priority
  );
  // endings.json always includes a no-condition "낙향" fallback for "finish".
  return candidates[0] ?? getEnding("end_retire")!;
}
