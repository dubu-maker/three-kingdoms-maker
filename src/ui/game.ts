// The in-game dashboard: HUD + stats / commands / activity-log columns, plus the
// event and ending overlays. Owns the turn loop by calling the DOM-free engine.

import { h, mount } from "./render";
import { navigate } from "./screens";
import { TOTAL_TURNS, type GameState } from "../game/state";
import { STAT_KEYS, STAT_META, successChance, type StatKey } from "../game/stats";
import { COMMANDS, runCommand, isRunOver, type Command } from "../game/schedule";
import { findTriggeredEvent, resolveChoice, type GameEvent } from "../game/events";
import { resolveEnding, hasCollapsed, type Ending } from "../game/endings";
import { makeRng } from "../game/random";
import { autoSave } from "../game/save";

type LogEntry = { turn: number; text: string; kind: "plain" | "success" | "fail" };

const STAT_COLOR: Record<StatKey, string> = {
  무력: "#c1443b",
  지략: "#5b8bd0",
  통솔: "#d8ac5a",
  인망: "#9b7bd4",
  체력: "#4fae86",
  스트레스: "#c96a3a",
};

let state: GameState;
let log: LogEntry[] = [];

export function startGame(initial: GameState): void {
  state = initial;
  log = [];
  render();
}

// ---------- turn loop ----------

function onCommand(command: Command): void {
  state = runCommand(state, command.id);
  pushLog(effectsSummary(command), "plain", `${command.label}`);

  if (hasCollapsed(state)) {
    finish("collapse");
    return;
  }

  const event = findTriggeredEvent(state);
  if (event) {
    state = { ...state, activeEventId: event.id };
    autoSave(state);
    render();
    openEvent(event);
    return;
  }

  if (isRunOver(state)) {
    finish("finish");
    return;
  }

  autoSave(state);
  render();
}

function onChoice(event: GameEvent, choiceIndex: number): void {
  const rng = makeRng(state.seed, state.rngState || undefined);
  const result = resolveChoice(state, event, choiceIndex, rng);
  state = result.state;
  pushLog(result.text, result.outcome === "plain" ? "plain" : result.outcome, event.title);

  if (hasCollapsed(state)) {
    showResult(event, result.text, () => finish("collapse"));
    return;
  }
  if (isRunOver(state)) {
    showResult(event, result.text, () => finish("finish"));
    return;
  }

  autoSave(state);
  showResult(event, result.text, () => {
    clearOverlay();
    render();
  });
}

function finish(trigger: "finish" | "collapse"): void {
  const ending = resolveEnding(state, trigger);
  state = { ...state, finished: true, endingId: ending.id };
  autoSave(state);
  render();
  openEnding(ending);
}

// ---------- logging ----------

function pushLog(text: string, kind: LogEntry["kind"], prefix?: string): void {
  if (!text) return;
  log.unshift({ turn: state.turn, text: prefix ? `${prefix} — ${text}` : text, kind });
  if (log.length > 40) log.pop();
}

// ---------- render: dashboard ----------

function render(): void {
  const screen = h("section", { class: "screen game-screen" }, [
    renderHud(),
    h("div", { class: "board" }, [renderStats(), renderCommands(), renderLog()]),
  ]);
  mount(screen);
}

function renderHud() {
  const p = state.player;
  const progress = Math.round((state.turn / TOTAL_TURNS) * 100);
  return h("div", { class: "hud" }, [
    h("div", { class: "hud-id" }, [
      h("span", { class: "hud-name" }, [p.name || "무명"]),
      h("span", { class: "hud-origin" }, [p.origin]),
    ]),
    hudBlock("날짜", `${state.date.year}년 ${state.date.month}월`),
    hudBlock("나이 · 진행", `${p.age}세 · ${state.turn}/${TOTAL_TURNS}턴`),
    hudBlock("금전", `${p.money}냥`),
    h("div", { class: "hud-progress" }, [h("i", { style: `width:${progress}%` }, [])]),
  ]);
}

function hudBlock(k: string, v: string) {
  return h("div", { class: "hud-block" }, [
    h("span", { class: "hud-k" }, [k]),
    h("span", { class: "hud-v" }, [v]),
  ]);
}

function renderStats() {
  const rows = STAT_KEYS.map((key) => {
    const v = state.player.stats[key];
    return h("div", { class: "stat-row", title: STAT_META[key].desc }, [
      h("span", { class: "stat-name" }, [key]),
      h("div", { class: "stat-bar" }, [
        h("div", { class: "stat-fill", style: `width:${Math.max(0, Math.min(100, v))}%;background:${STAT_COLOR[key]}` }, []),
      ]),
      h("span", { class: "stat-val" }, [String(v)]),
    ]);
  });
  return panel("능력치", `${state.player.age}세`, rows);
}

function renderCommands() {
  const buttons = COMMANDS.map((command) =>
    h("button", { class: "cmd-btn", onclick: () => onCommand(command) }, [
      h("span", { class: "cmd-label" }, [command.label]),
      h("span", { class: "cmd-desc" }, [command.desc]),
      effectsBadge(command),
    ])
  );
  return panel(
    "이번 달 행동",
    "한 번 선택 = 1개월",
    [h("div", { class: "cmd-grid" }, buttons)]
  );
}

function renderLog() {
  const body =
    log.length === 0
      ? [h("p", { class: "log-empty" }, ["행동을 선택하면 이곳에 기록이 쌓인다."])]
      : log.map((entry) =>
          h("div", { class: `log-item ${entry.kind}` }, [
            h("div", { class: "log-when" }, [`${Math.floor((entry.turn - 1) / 12) + 1}년 ${((entry.turn - 1) % 12) + 1}월`]),
            h("div", { class: "log-text" }, [entry.text]),
          ])
        );
  return panel("활동 기록", `${log.length}건`, [h("div", { class: "log-list" }, body)]);
}

function panel(title: string, note: string, body: Node[]) {
  return h("div", { class: "panel" }, [
    h("div", { class: "panel-head" }, [
      h("h3", {}, [title]),
      h("span", { class: "panel-note" }, [note]),
    ]),
    h("div", { class: "panel-body" }, body),
  ]);
}

// ---------- render: effect previews ----------

function effectsBadge(command: Command) {
  const parts: Node[] = [];
  for (const [key, delta] of Object.entries(command.statEffects)) {
    if (!delta) continue;
    parts.push(
      h("span", { class: delta > 0 ? "eff-up" : "eff-down" }, [`${key}${delta > 0 ? "+" : ""}${delta} `])
    );
  }
  if (command.moneyEffect) {
    parts.push(
      h("span", { class: "eff-money" }, [`금전${command.moneyEffect > 0 ? "+" : ""}${command.moneyEffect}`])
    );
  }
  return h("span", { class: "cmd-eff" }, parts);
}

function effectsSummary(command: Command): string {
  const parts: string[] = [];
  for (const [key, delta] of Object.entries(command.statEffects)) {
    if (delta) parts.push(`${key}${delta > 0 ? "+" : ""}${delta}`);
  }
  if (command.moneyEffect) parts.push(`금전${command.moneyEffect > 0 ? "+" : ""}${command.moneyEffect}`);
  return parts.join(" ");
}

// ---------- overlays ----------

function overlay(node: Node): void {
  clearOverlay();
  const el = h("div", { class: "overlay", id: "overlay" }, [node]);
  document.body.append(el);
}

function clearOverlay(): void {
  document.getElementById("overlay")?.remove();
}

function openEvent(event: GameEvent): void {
  const choices = event.choices.map((choice, index) => {
    const odds = choice.check
      ? `성공 ${Math.round(successChance(state.player.stats[choice.check.stat], choice.check.dc) * 100)}%`
      : "확정";
    return h("button", { class: "choice-btn", onclick: () => onChoice(event, index) }, [
      h("span", {}, [choice.label]),
      h("span", { class: "choice-odds" }, [odds]),
    ]);
  });

  overlay(
    h("div", { class: "modal" }, [
      h("div", { class: "modal-head" }, [
        h("div", { class: "modal-tag" }, ["사건"]),
        h("h2", { class: "modal-title" }, [event.title]),
      ]),
      h("div", { class: "modal-body" }, [
        h("p", { class: "modal-text" }, [event.text]),
        h("div", { class: "modal-choices" }, choices),
      ]),
    ])
  );
}

function showResult(event: GameEvent, text: string, onContinue: () => void): void {
  render();
  overlay(
    h("div", { class: "modal" }, [
      h("div", { class: "modal-head" }, [
        h("div", { class: "modal-tag" }, ["결과"]),
        h("h2", { class: "modal-title" }, [event.title]),
      ]),
      h("div", { class: "modal-body" }, [
        h("p", { class: "modal-result" }, [text || "..."]),
        h("button", { class: "btn btn-primary", onclick: onContinue }, ["계속"]),
      ]),
    ])
  );
}

function openEnding(ending: Ending): void {
  const stats = STAT_KEYS.map((key) =>
    h("span", {}, [`${key} ${state.player.stats[key]}`])
  );
  stats.push(h("span", {}, [`금전 ${state.player.money}`]));

  overlay(
    h("div", { class: "modal ending" }, [
      h("div", { class: "modal-head" }, [
        h("div", { class: "modal-tag" }, [`엔딩 · ${state.player.age}세`]),
        h("h2", { class: "modal-title" }, [ending.label]),
      ]),
      h("div", { class: "modal-body" }, [
        h("p", { class: "modal-text" }, [ending.text]),
        h("div", { class: "ending-stats" }, stats),
        h("button", { class: "btn btn-primary", onclick: () => { clearOverlay(); navigate("title"); } }, [
          "타이틀로",
        ]),
      ]),
    ])
  );
}
