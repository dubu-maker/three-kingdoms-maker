// Tiny DOM helpers. The UI layer owns the DOM; the game engine (src/game) never
// imports anything from here.

type Attrs = Record<string, string | number | boolean | EventListener | undefined>;

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  children: (Node | string)[] = []
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === false) continue;
    if (key === "class") {
      el.className = String(value);
    } else if (key.startsWith("on") && typeof value === "function") {
      el.addEventListener(key.slice(2).toLowerCase(), value as EventListener);
    } else if (value === true) {
      el.setAttribute(key, "");
    } else {
      el.setAttribute(key, String(value));
    }
  }
  for (const child of children) {
    el.append(typeof child === "string" ? document.createTextNode(child) : child);
  }
  return el;
}

let root: HTMLElement | null = null;

export function getRoot(): HTMLElement {
  if (!root) {
    root = document.getElementById("app");
    if (!root) throw new Error("#app root not found");
  }
  return root;
}

export function mount(node: Node): void {
  const el = getRoot();
  el.replaceChildren(node);
}
