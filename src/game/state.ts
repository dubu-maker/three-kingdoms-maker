// The canonical game state shape + initial-state factory. DOM-free.

import { makeInitialStats, type Stats } from "./stats";

// bump when the saved shape changes; save.ts uses it to migrate old saves.
export const SCHEMA_VERSION = 1;

export const START_AGE = 15;
export const END_AGE = 25;
export const TOTAL_TURNS = (END_AGE - START_AGE) * 12; // 120 turns, 1 turn = 1 month

export type GameDate = { year: number; month: number }; // year 1..10, month 1..12

export type PlayerState = {
  name: string;
  origin: string;
  age: number;
  stats: Stats;
  money: number;
};

export type EventRecord = {
  turn: number;
  eventId: string;
  choiceIndex: number;
  outcome: "success" | "fail" | "plain";
};

export type GameState = {
  schemaVersion: number;
  gameId: string;
  seed: string;
  rngState: number;
  turn: number; // 0-based, 0..TOTAL_TURNS
  date: GameDate;
  player: PlayerState;
  activeEventId: string | null;
  eventHistory: EventRecord[];
  finished: boolean;
  endingId: string | null;
};

export function turnToDate(turn: number): GameDate {
  return { year: Math.floor(turn / 12) + 1, month: (turn % 12) + 1 };
}

export function createInitialState(opts: {
  name: string;
  origin: string;
  seed: string;
  gameId: string;
}): GameState {
  return {
    schemaVersion: SCHEMA_VERSION,
    gameId: opts.gameId,
    seed: opts.seed,
    rngState: 0,
    turn: 0,
    date: turnToDate(0),
    player: {
      name: opts.name,
      origin: opts.origin,
      age: START_AGE,
      stats: makeInitialStats(),
      money: 50,
    },
    activeEventId: null,
    eventHistory: [],
    finished: false,
    endingId: null,
  };
}
