// Monthly command engine. Interprets data/commands.json; holds no content itself.
// Pure functions — given a state and a command id, returns the next state.

import commandsData from "../data/commands.json";
import { applyStatDeltas, type StatKey } from "./stats";
import { turnToDate, START_AGE, TOTAL_TURNS, type GameState } from "./state";

export type Command = {
  id: string;
  label: string;
  desc: string;
  statEffects: Partial<Record<StatKey, number>>;
  moneyEffect?: number;
};

export const COMMANDS = commandsData as Command[];

export function getCommand(id: string): Command | undefined {
  return COMMANDS.find((c) => c.id === id);
}

/** Apply a chosen command's effects and advance exactly one turn (one month). */
export function runCommand(state: GameState, commandId: string): GameState {
  const command = getCommand(commandId);
  if (!command || state.finished) return state;

  const stats = applyStatDeltas(state.player.stats, command.statEffects);
  const money = Math.max(0, state.player.money + (command.moneyEffect ?? 0));

  const turn = Math.min(state.turn + 1, TOTAL_TURNS);
  const date = turnToDate(turn);
  const age = START_AGE + Math.floor(turn / 12);

  return {
    ...state,
    turn,
    date,
    player: { ...state.player, stats, money, age },
  };
}

/** Has the run reached its natural end (age 25 / 120 turns)? */
export function isRunOver(state: GameState): boolean {
  return state.turn >= TOTAL_TURNS;
}
