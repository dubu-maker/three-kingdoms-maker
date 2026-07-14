// Screen router: title / new-game / load / settings, and the hand-off into the
// in-game dashboard (ui/game.ts).

import { h, mount } from "./render";
import { createInitialState } from "../game/state";
import { listSaves, readSave, deleteSave, type SlotId } from "../game/save";
import { startGame } from "./game";

export type ScreenId = "title" | "new-game" | "load" | "settings";

const ORIGINS = [
  "몰락한 사족 집안",
  "변경을 지키던 무가",
  "저잣거리 상인의 자식",
  "산골 농가의 아이",
  "떠돌이 유랑민",
];

export function navigate(id: ScreenId): void {
  switch (id) {
    case "title":
      return renderTitle();
    case "new-game":
      return renderNewGame();
    case "load":
      return renderLoad();
    case "settings":
      return renderSettings();
  }
}

function renderTitle(): void {
  const hasSave = listSaves().length > 0;

  const screen = h("section", { class: "screen title-screen" }, [
    h("div", { class: "title-brand" }, [
      h("div", { class: "title-mark" }, ["난세 육성 시뮬레이션"]),
      h("h1", { class: "title-main" }, ["삼국지 메이커"]),
      h("div", { class: "title-en" }, ["Maker of Three Kingdoms"]),
      h("p", { class: "title-tagline" }, [
        "무명의 소년소녀가 15세부터 25세까지, 난세의 10년을 살아낸다. 매달의 선택이 쌓여 장군·책사·호족·상인, 혹은 낙향과 요절로 갈린다. 어떤 이름으로 기억될 것인가.",
      ]),
      h("div", { class: "title-footer" }, ["v0.1.0 · PC 웹 · 세션 2"]),
    ]),
    h("div", { class: "title-menu" }, [
      h("button", { class: "btn btn-primary", onclick: () => navigate("new-game") }, ["새 게임"]),
      h("button", { class: "btn", disabled: !hasSave, onclick: () => navigate("load") }, ["이어하기"]),
      h("button", { class: "btn", onclick: () => navigate("settings") }, ["설정"]),
    ]),
  ]);

  mount(screen);
}

function renderNewGame(): void {
  const nameInput = h("input", {
    class: "field-input",
    type: "text",
    maxlength: 12,
    placeholder: "이름을 입력 (최대 12자)",
    value: "",
  });

  const originSelect = h(
    "select",
    { class: "field-select" },
    ORIGINS.map((o) => h("option", { value: o }, [o]))
  ) as HTMLSelectElement;

  const start = () => {
    const name = (nameInput as HTMLInputElement).value.trim() || "무명";
    const origin = originSelect.value || ORIGINS[0];
    const seed = crypto.randomUUID();
    const gameId = crypto.randomUUID();
    const initial = createInitialState({ name, origin, seed, gameId });
    startGame(initial);
  };

  const screen = h("section", { class: "screen" }, [
    h("div", { class: "form-screen" }, [
      h("h1", { class: "form-title" }, ["인물 만들기"]),
      h("p", { class: "form-sub" }, ["15세, 난세의 어느 이름 없는 소년소녀. 10년 뒤를 함께 정한다."]),
      h("label", { class: "field" }, [
        h("span", { class: "field-label" }, ["이름"]),
        nameInput,
      ]),
      h("label", { class: "field" }, [
        h("span", { class: "field-label" }, ["출신"]),
        originSelect,
        h("span", { class: "field-hint" }, ["출신은 지금은 배경 설정용이다. 이후 시작 능력치 보정으로 확장 예정."]),
      ]),
      h("div", { class: "form-actions" }, [
        h("button", { class: "btn btn-ghost", onclick: () => navigate("title") }, ["← 뒤로"]),
        h("button", { class: "btn btn-primary", onclick: start }, ["시작"]),
      ]),
    ]),
  ]);

  mount(screen);
}

function renderLoad(): void {
  const saves = listSaves();

  const rows = saves.map((s) =>
    h("button", { class: "btn", onclick: () => resume(s.slot) }, [
      `${slotLabel(s.slot)} · ${s.name} · ${s.turn}턴 · ${new Date(s.savedAt).toLocaleString("ko-KR")}`,
    ])
  );

  const body = saves.length === 0 ? [h("p", { class: "form-sub" }, ["저장된 게임이 없다."])] : rows;

  const screen = h("section", { class: "screen" }, [
    h("div", { class: "form-screen" }, [
      h("h1", { class: "form-title" }, ["이어하기"]),
      h("div", { class: "title-menu" }, [
        ...body,
        h("button", { class: "btn btn-ghost", onclick: () => navigate("title") }, ["← 뒤로"]),
      ]),
    ]),
  ]);

  mount(screen);
}

function resume(slot: SlotId): void {
  const loaded = readSave(slot);
  if (!loaded) {
    navigate("load");
    return;
  }
  startGame(loaded);
}

function renderSettings(): void {
  const clearAll = () => {
    for (const s of listSaves()) deleteSave(s.slot);
    navigate("settings");
  };

  const screen = h("section", { class: "screen" }, [
    h("div", { class: "form-screen" }, [
      h("h1", { class: "form-title" }, ["설정"]),
      h("p", { class: "form-sub" }, ["세이브는 이 브라우저에만 저장된다 (localStorage)."]),
      h("div", { class: "title-menu" }, [
        h("button", { class: "btn", onclick: clearAll }, ["모든 세이브 삭제"]),
        h("button", { class: "btn btn-ghost", onclick: () => navigate("title") }, ["← 뒤로"]),
      ]),
    ]),
  ]);

  mount(screen);
}

function slotLabel(slot: SlotId): string {
  return slot === "auto" ? "자동" : slot.toUpperCase();
}
