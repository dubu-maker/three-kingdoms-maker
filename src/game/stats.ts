// Stat definitions and the core numeric rules. DOM-free, pure functions.

export const STAT_KEYS = ["무력", "지략", "통솔", "인망", "체력", "스트레스"] as const;
export type StatKey = (typeof STAT_KEYS)[number];

export type Stats = Record<StatKey, number>;

export const STAT_META: Record<StatKey, { label: string; desc: string; max: number }> = {
  무력: { label: "무력", desc: "전투와 무술대회", max: 100 },
  지략: { label: "지략", desc: "계책과 관직 시험", max: 100 },
  통솔: { label: "통솔", desc: "병사 지휘, 인망과 시너지", max: 100 },
  인망: { label: "인망", desc: "인재 영입과 민심", max: 100 },
  체력: { label: "체력", desc: "행동 자원. 0이면 쓰러진다", max: 100 },
  스트레스: { label: "스트레스", desc: "높으면 이벤트 실패율 증가", max: 100 },
};

export function makeInitialStats(): Stats {
  return { 무력: 8, 지략: 8, 통솔: 8, 인망: 10, 체력: 80, 스트레스: 0 };
}

export function clamp(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, value));
}

/** Apply signed deltas to a stat block, clamped to [0, max]. Returns a new object. */
export function applyStatDeltas(stats: Stats, deltas: Partial<Stats>): Stats {
  const next: Stats = { ...stats };
  for (const key of STAT_KEYS) {
    const delta = deltas[key];
    if (typeof delta === "number") {
      next[key] = clamp(next[key] + delta, 0, STAT_META[key].max);
    }
  }
  return next;
}

/**
 * Success probability for a DC (difficulty) check, per CLAUDE.md:
 *   p = clamp((stat - dc + 50) / 100)  in [0, 1]
 */
export function successChance(stat: number, dc: number): number {
  return clamp((stat - dc + 50) / 100, 0, 1);
}
