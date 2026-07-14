// Persistence boundary. The rest of the app must never touch localStorage
// directly — go through here so the Capacitor (Preferences) swap is a one-file
// change later.

import { SCHEMA_VERSION, type GameState } from "./state";

const PREFIX = "tkm.save.";
const AUTO_SLOT = "auto";
const MANUAL_SLOTS = ["s1", "s2", "s3"] as const;

export type SlotId = typeof AUTO_SLOT | (typeof MANUAL_SLOTS)[number];
export const ALL_SLOTS: SlotId[] = [AUTO_SLOT, ...MANUAL_SLOTS];

export type SaveMeta = {
  slot: SlotId;
  name: string;
  turn: number;
  savedAt: number;
};

type SaveEnvelope = {
  schemaVersion: number;
  savedAt: number;
  state: GameState;
};

function key(slot: SlotId): string {
  return PREFIX + slot;
}

export function writeSave(slot: SlotId, state: GameState): void {
  const envelope: SaveEnvelope = {
    schemaVersion: SCHEMA_VERSION,
    savedAt: Date.now(),
    state,
  };
  localStorage.setItem(key(slot), JSON.stringify(envelope));
}

export function autoSave(state: GameState): void {
  writeSave(AUTO_SLOT, state);
}

/** Migrate an older envelope forward. Add cases here as SCHEMA_VERSION grows. */
function migrate(envelope: SaveEnvelope): GameState | null {
  if (envelope.schemaVersion === SCHEMA_VERSION) {
    return envelope.state;
  }
  // no migrations defined yet — refuse rather than load a mismatched save.
  return null;
}

export function readSave(slot: SlotId): GameState | null {
  const raw = localStorage.getItem(key(slot));
  if (!raw) return null;
  try {
    const envelope = JSON.parse(raw) as SaveEnvelope;
    return migrate(envelope);
  } catch {
    return null;
  }
}

export function deleteSave(slot: SlotId): void {
  localStorage.removeItem(key(slot));
}

export function listSaves(): SaveMeta[] {
  const metas: SaveMeta[] = [];
  for (const slot of ALL_SLOTS) {
    const raw = localStorage.getItem(key(slot));
    if (!raw) continue;
    try {
      const env = JSON.parse(raw) as SaveEnvelope;
      metas.push({ slot, name: env.state.player.name, turn: env.state.turn, savedAt: env.savedAt });
    } catch {
      // ignore corrupt slot
    }
  }
  return metas;
}

export function exportSave(state: GameState): string {
  return JSON.stringify({ schemaVersion: SCHEMA_VERSION, savedAt: Date.now(), state }, null, 2);
}

export function importSave(json: string): GameState | null {
  try {
    return migrate(JSON.parse(json) as SaveEnvelope);
  } catch {
    return null;
  }
}
