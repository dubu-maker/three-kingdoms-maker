// Event engine. Interprets data/events.json. Decides which event (if any) fires
// this turn and resolves a chosen option. DOM-free.
//
// SESSION 1: types + trigger/condition matching + choice resolution scaffold.
// SESSION 3 will wire this into the turn loop and the choice modal UI.

import eventsData from "../data/events.json";
import { applyStatDeltas, successChance, type StatKey } from "./stats";
import type { GameState } from "./state";
import type { Rng } from "./random";

type StatMap = Partial<Record<StatKey, number>>;

export type EventTrigger =
  | { type: "date"; year: number; month: number }
  | { type: "stat"; stat: StatKey; gte: number };

export type EventCondition = { stat: StatKey; gte: number } | null;

export type EventOutcome = { effects: StatMap; text: string };

export type EventChoice = {
  label: string;
  effects?: StatMap;
  text?: string;
  check?: { stat: StatKey; dc: number };
  success?: EventOutcome;
  fail?: EventOutcome;
};

export type GameEvent = {
  id: string;
  trigger: EventTrigger;
  condition: EventCondition;
  title: string;
  text: string;
  choices: EventChoice[];
};

export const EVENTS = eventsData as GameEvent[];

export function getEvent(id: string): GameEvent | undefined {
  return EVENTS.find((e) => e.id === id);
}

function conditionMet(state: GameState, condition: EventCondition): boolean {
  if (!condition) return true;
  return state.player.stats[condition.stat] >= condition.gte;
}

function triggerMet(state: GameState, trigger: EventTrigger): boolean {
  if (trigger.type === "date") {
    return state.date.year === trigger.year && state.date.month === trigger.month;
  }
  return state.player.stats[trigger.stat] >= trigger.gte;
}

/** First event whose trigger + condition match this turn and that hasn't fired yet. */
export function findTriggeredEvent(state: GameState): GameEvent | null {
  const seen = new Set(state.eventHistory.map((r) => r.eventId));
  for (const event of EVENTS) {
    if (seen.has(event.id)) continue;
    if (triggerMet(state, event.trigger) && conditionMet(state, event.condition)) {
      return event;
    }
  }
  return null;
}

export type ChoiceResult = {
  state: GameState;
  outcome: "success" | "fail" | "plain";
  text: string;
};

/** Resolve a choice, rolling a DC check with the seeded RNG when present. */
export function resolveChoice(
  state: GameState,
  event: GameEvent,
  choiceIndex: number,
  rng: Rng
): ChoiceResult {
  const choice = event.choices[choiceIndex];
  let effects: StatMap = choice.effects ?? {};
  let text = choice.text ?? "";
  let outcome: ChoiceResult["outcome"] = "plain";

  if (choice.check && choice.success && choice.fail) {
    const p = successChance(state.player.stats[choice.check.stat], choice.check.dc);
    const won = rng.next() < p;
    const branch = won ? choice.success : choice.fail;
    effects = branch.effects;
    text = branch.text;
    outcome = won ? "success" : "fail";
  }

  const stats = applyStatDeltas(state.player.stats, effects);
  const nextState: GameState = {
    ...state,
    rngState: rng.state(),
    player: { ...state.player, stats },
    activeEventId: null,
    eventHistory: [
      ...state.eventHistory,
      { turn: state.turn, eventId: event.id, choiceIndex, outcome },
    ],
  };

  return { state: nextState, outcome, text };
}
