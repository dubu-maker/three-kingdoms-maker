// Screen router. Session 1 ships the title screen plus stub destinations so the
// navigation architecture is in place; sessions 2+ replace the stubs with the
// real new-game / load / settings / game screens.

import { h, mount } from "./render";
import { listSaves } from "../game/save";

export type ScreenId = "title" | "new-game" | "load" | "settings";

export function navigate(id: ScreenId): void {
  switch (id) {
    case "title":
      return renderTitle();
    case "new-game":
      return renderStub("새 게임", "인물 생성은 세션 2에서 구현됩니다.");
    case "load":
      return renderLoad();
    case "settings":
      return renderStub("설정", "설정 화면은 이후 세션에서 구현됩니다.");
  }
}

function renderTitle(): void {
  const hasSave = listSaves().length > 0;

  const screen = h("section", { class: "screen title-screen" }, [
    h("div", { class: "title-mark" }, ["난세 육성 시뮬레이션"]),
    h("h1", { class: "title-main" }, ["삼국지 메이커"]),
    h("div", { class: "title-en" }, ["Maker of Three Kingdoms"]),
    h("p", { class: "title-tagline" }, [
      "무명의 소년소녀가 15세부터 25세까지, 난세의 10년을 살아낸다. 어떤 이름으로 기억될 것인가.",
    ]),
    h("div", { class: "title-actions" }, [
      h("button", { class: "btn btn-primary", onclick: () => navigate("new-game") }, ["새 게임"]),
      h("button", { class: "btn", disabled: !hasSave, onclick: () => navigate("load") }, ["이어하기"]),
      h("button", { class: "btn", onclick: () => navigate("settings") }, ["설정"]),
    ]),
    h("div", { class: "title-footer" }, ["v0.0.0 · 세션 1 스캐폴딩"]),
  ]);

  mount(screen);
}

function renderLoad(): void {
  const saves = listSaves();
  if (saves.length === 0) {
    return renderStub("이어하기", "저장된 게임이 없습니다.");
  }
  const list = saves.map((s) =>
    h("button", { class: "btn" }, [`${s.slot} · ${s.name} · ${s.turn}턴`])
  );
  const screen = h("section", { class: "screen" }, [
    h("h1", { class: "title-main" }, ["이어하기"]),
    h("div", { class: "title-actions" }, [
      ...list,
      h("button", { class: "btn", onclick: () => navigate("title") }, ["← 뒤로"]),
    ]),
  ]);
  mount(screen);
}

function renderStub(title: string, note: string): void {
  const screen = h("section", { class: "screen title-screen" }, [
    h("h1", { class: "title-main" }, [title]),
    h("p", { class: "title-tagline" }, [note]),
    h("div", { class: "title-actions" }, [
      h("button", { class: "btn", onclick: () => navigate("title") }, ["← 뒤로"]),
    ]),
  ]);
  mount(screen);
}
