import { createElement, icons } from "lucide";

type ElementOptions = {
  cls?: string;
  text?: string;
  attr?: Record<string, string | number | boolean | null | undefined>;
  [key: string]: unknown;
};

type IconNode = [string, Record<string, string | number>][];

function applyOptions<T extends HTMLElement>(el: T, options?: string | ElementOptions): T {
  if (!options) return el;
  if (typeof options === "string") {
    el.className = options;
    return el;
  }
  if (options.cls) el.className = options.cls;
  if (options.text !== undefined) el.textContent = options.text;
  for (const [name, value] of Object.entries(options.attr ?? {})) {
    if (value === null || value === undefined || value === false) continue;
    el.setAttribute(name, value === true ? "" : String(value));
  }
  for (const [name, value] of Object.entries(options)) {
    if (name === "cls" || name === "text" || name === "attr" || value === undefined) continue;
    try {
      if (name in el) (el as unknown as Record<string, unknown>)[name] = value;
      else el.setAttribute(name, String(value));
    } catch {
      el.setAttribute(name, String(value));
    }
  }
  return el;
}

function makeElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  options?: string | ElementOptions,
  parent?: Element | DocumentFragment,
): HTMLElementTagNameMap[K] {
  const el = applyOptions(document.createElement(tag), options);
  parent?.appendChild(el);
  return el;
}

function installElementExtensions(): void {
  const methods = {
    createEl(tag: string, options?: string | ElementOptions) {
      return makeElement(tag as keyof HTMLElementTagNameMap, options, this);
    },
    createDiv(options?: string | ElementOptions) {
      return makeElement("div", options, this);
    },
    createSpan(options?: string | ElementOptions) {
      return makeElement("span", options, this);
    },
    empty() {
      this.replaceChildren();
    },
    addClass(classes: string) {
      this.classList.add(...classes.split(/\s+/).filter(Boolean));
    },
    removeClass(classes: string) {
      this.classList.remove(...classes.split(/\s+/).filter(Boolean));
    },
    toggleClass(name: string, force?: boolean) {
      return this.classList.toggle(name, force);
    },
    hasClass(name: string) {
      return this.classList.contains(name);
    },
    setText(text: string) {
      this.textContent = text;
    },
    setAttr(name: string, value: string | number | boolean) {
      this.setAttribute(name, String(value));
    },
    getAttr(name: string) {
      return this.getAttribute(name);
    },
    find(selector: string) {
      return this.querySelector(selector);
    },
    show() {
      this.hidden = false;
      this.style.removeProperty("display");
    },
    hide() {
      this.hidden = true;
    },
    detach() {
      this.remove();
    },
  };
  Object.assign(HTMLElement.prototype, methods);
  Object.assign(DocumentFragment.prototype, methods);
  Object.assign(Node.prototype, {
    detach() { this.parentNode?.removeChild(this); },
  });
}

installElementExtensions();

export function createEl<K extends keyof HTMLElementTagNameMap>(tag: K, options?: string | ElementOptions, parent?: Element | DocumentFragment) {
  return makeElement(tag, options, parent);
}
export function createDiv(options?: string | ElementOptions, parent?: Element | DocumentFragment) {
  return makeElement("div", options, parent);
}
export function createSpan(options?: string | ElementOptions, parent?: Element | DocumentFragment) {
  return makeElement("span", options, parent);
}
export function createFragment(callback?: (fragment: DocumentFragment) => void): DocumentFragment {
  const fragment = document.createDocumentFragment();
  callback?.(fragment);
  return fragment;
}

Object.assign(globalThis, { createEl, createDiv, createSpan, createFragment });

function iconPascalName(name: string): string {
  return name.split(/[-_]/).map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("");
}

export function setIcon(target: HTMLElement, name: string): void {
  const icon = (icons as unknown as Record<string, IconNode>)[iconPascalName(name)];
  target.replaceChildren();
  if (!icon) return;
  const svg = createElement(icon, { class: ["svg-icon"], "stroke-width": 2 });
  svg.setAttribute("aria-hidden", "true");
  target.appendChild(svg);
}

export function normalizePath(path: string): string {
  return path.replace(/\\/g, "/").replace(/\/{2,}/g, "/").replace(/^\.\//, "");
}

export function getLanguage(): string {
  return window.moment.locale();
}

export async function requestUrl(options: { url: string; method?: string; headers?: Record<string, string>; body?: BodyInit }): Promise<{ status: number; text: string; json: unknown; arrayBuffer: ArrayBuffer }> {
  const response = await fetch(options.url, { method: options.method, headers: options.headers, body: options.body });
  const text = await response.text();
  let json: unknown = null;
  try { json = JSON.parse(text); } catch { /* not JSON */ }
  return { status: response.status, text, json, arrayBuffer: new TextEncoder().encode(text).buffer };
}

export class Notice {
  constructor(message: string, timeout = 4000) {
    const host = document.querySelector<HTMLElement>(".web-notices") ?? createDiv("web-notices", document.body);
    const notice = createDiv("web-notice", host);
    notice.setText(message);
    window.setTimeout(() => notice.remove(), timeout);
  }
}

export class App {
  workspace: any;
  vault: any;
  constructor() {
    this.workspace = {
      activeEditor: null,
      onLayoutReady: (callback: () => void) => callback(),
      trigger: () => undefined,
      getLeavesOfType: () => [],
      getLeaf: () => null,
      revealLeaf: () => undefined,
    };
    this.vault = createVault();
  }
}

type ViewFactory = (leaf: WorkspaceLeaf) => ItemView;

export class Plugin {
  app: App;
  manifest: any;
  registeredViews = new Map<string, ViewFactory>();
  constructor(app: App, manifest: unknown) {
    this.app = app;
    this.manifest = manifest;
  }
  async loadData(): Promise<unknown> {
    try { return JSON.parse(localStorage.getItem(`obsidian-plugin:${this.manifest.id}`) ?? "null"); }
    catch { return null; }
  }
  async saveData(data: unknown): Promise<void> {
    localStorage.setItem(`obsidian-plugin:${this.manifest.id}`, JSON.stringify(data));
  }
  registerView(type: string, factory: ViewFactory): void { this.registeredViews.set(type, factory); }
  addRibbonIcon(): HTMLElement { return createEl("button"); }
  addCommand(): void {}
  addSettingTab(): void {}
  register(): void {}
  registerEvent(): void {}
  registerDomEvent(): void {}
  registerInterval(): void {}
  registerEditorExtension(): void {}
}

export class WorkspaceLeaf {
  view: ItemView | null = null;
}

export class ItemView {
  app: App;
  leaf: WorkspaceLeaf;
  containerEl: HTMLElement;
  contentEl: HTMLElement;
  navigation = false;
  constructor(leaf: WorkspaceLeaf) {
    this.leaf = leaf;
    this.app = webApp;
    this.containerEl = createDiv("web-view-container");
    this.contentEl = createDiv("view-content", this.containerEl);
  }
  getViewType(): string { return ""; }
  getDisplayText(): string { return ""; }
  getIcon(): string { return ""; }
  async onOpen(): Promise<void> {}
  async onClose(): Promise<void> {}
}

class KeyScope {
  private handlers = new Set<(event: KeyboardEvent) => void>();
  register(_modifiers: string[], key: string, callback: () => unknown): void {
    const handler = (event: KeyboardEvent) => {
      if (event.key !== key) return;
      const result = callback();
      if (result === false) event.preventDefault();
    };
    document.addEventListener("keydown", handler);
    this.handlers.add(handler);
  }
  unregisterAll(): void {
    for (const handler of this.handlers) document.removeEventListener("keydown", handler);
    this.handlers.clear();
  }
}

export class Modal {
  app: App;
  modalEl: HTMLElement;
  contentEl: HTMLElement;
  titleEl: HTMLElement;
  scope = new KeyScope();
  private containerEl: HTMLElement;
  private closeButton: HTMLElement;
  private escapeHandler: (event: KeyboardEvent) => void;
  constructor(app: App) {
    this.app = app;
    this.containerEl = createDiv("modal-container");
    const background = createDiv("modal-bg", this.containerEl);
    this.modalEl = createDiv("modal", this.containerEl);
    this.closeButton = createEl("button", { cls: "modal-close-button", attr: { "aria-label": "Close" } }, this.modalEl);
    this.closeButton.setText("×");
    this.titleEl = createDiv("modal-title", this.modalEl);
    this.contentEl = createDiv("modal-content", this.modalEl);
    background.addEventListener("click", () => this.close());
    this.closeButton.addEventListener("click", () => this.close());
    this.containerEl.addEventListener("click", (event) => { if (event.target === this.containerEl) this.close(); });
    this.escapeHandler = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        this.close();
      }
    };
    this.containerEl.dataset.modalRoot = "true";
  }
  open(): void {
    document.body.appendChild(this.containerEl);
    this.containerEl.classList.add("is-open");
    document.addEventListener("keydown", this.escapeHandler);
    this.onOpen();
  }
  close(): void {
    if (!this.containerEl.isConnected) return;
    document.removeEventListener("keydown", this.escapeHandler);
    this.scope.unregisterAll();
    this.containerEl.remove();
    this.onClose();
  }
  setTitle(title: string): this { this.titleEl.setText(title); return this; }
  onOpen(): void {}
  onClose(): void {}
}

type MenuEntry = { title: string; icon?: string; checked?: boolean; callback?: () => void };
class MenuItem {
  constructor(private entry: MenuEntry) {}
  setTitle(title: string): this { this.entry.title = title; return this; }
  setIcon(icon: string): this { this.entry.icon = icon; return this; }
  setChecked(checked: boolean): this { this.entry.checked = checked; return this; }
  onClick(callback: () => void): this { this.entry.callback = callback; return this; }
}

export class Menu {
  private entries: Array<MenuEntry | null> = [];
  private element: HTMLElement | null = null;
  private outsideHandler: ((event: PointerEvent) => void) | null = null;
  private escapeHandler: ((event: KeyboardEvent) => void) | null = null;
  addItem(callback: (item: MenuItem) => unknown): this {
    const entry: MenuEntry = { title: "" };
    callback(new MenuItem(entry));
    this.entries.push(entry);
    return this;
  }
  addSeparator(): this { this.entries.push(null); return this; }
  showAtMouseEvent(event: MouseEvent): void { this.showAtPosition({ x: event.clientX, y: event.clientY }); }
  showAtPosition(position: { x: number; y: number }): void {
    this.close();
    const menu = createDiv("menu", document.body);
    this.element = menu;
    menu.style.left = `${Math.min(position.x, innerWidth - 240)}px`;
    menu.style.top = `${Math.min(position.y, innerHeight - 300)}px`;
    for (const entry of this.entries) {
      if (!entry) { createDiv("menu-separator", menu); continue; }
      const row = createEl("button", { cls: `menu-item${entry.checked ? " is-checked" : ""}` }, menu);
      if (entry.icon) setIcon(createSpan("menu-item-icon", row), entry.icon);
      createSpan("menu-item-title", row).setText(entry.title);
      row.addEventListener("click", () => { this.close(); entry.callback?.(); });
    }
    this.outsideHandler = (event) => { if (!menu.contains(event.target as Node)) this.close(); };
    this.escapeHandler = (event) => { if (event.key === "Escape") this.close(); };
    window.setTimeout(() => {
      if (!this.element) return;
      document.addEventListener("pointerdown", this.outsideHandler!);
      document.addEventListener("keydown", this.escapeHandler!);
    }, 0);
  }
  close(): void {
    this.element?.remove();
    this.element = null;
    if (this.outsideHandler) document.removeEventListener("pointerdown", this.outsideHandler);
    if (this.escapeHandler) document.removeEventListener("keydown", this.escapeHandler);
    this.outsideHandler = null;
    this.escapeHandler = null;
  }
}

export class TFile { constructor(public path: string) {} }
export class TFolder { constructor(public path: string) {} }
export class FuzzySuggestModal<T> extends Modal {
  getItems(): T[] { return []; }
  getItemText(_item: T): string { return ""; }
  onChooseItem(_item: T): void {}
}
export class PluginSettingTab { constructor(public app: App, public plugin: Plugin) {} display(): void {} }
export class Setting {
  constructor(_container: HTMLElement) {}
  setName(_name: string): this { return this; }
  setDesc(_desc: string): this { return this; }
  addText(_cb: (component: any) => unknown): this { return this; }
  addToggle(_cb: (component: any) => unknown): this { return this; }
  addDropdown(_cb: (component: any) => unknown): this { return this; }
  addButton(_cb: (component: any) => unknown): this { return this; }
  addExtraButton(_cb: (component: any) => unknown): this { return this; }
  addSlider(_cb: (component: any) => unknown): this { return this; }
}

function downloadMarkdown(path: string, contents: string): TFile {
  const file = new Blob([contents], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = createEl("a", { attr: { href: url, download: path.split("/").pop() ?? "note.md" } }, document.body);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  return new TFile(path);
}

function createVault(): any {
  const keyFor = (path: string) => `obsidian-vault:${normalizePath(path)}`;
  const adapter = {
    exists: async (path: string) => localStorage.getItem(keyFor(path)) !== null,
    read: async (path: string) => localStorage.getItem(keyFor(path)) ?? "",
    write: async (path: string, contents: string) => localStorage.setItem(keyFor(path), contents),
    remove: async (path: string) => localStorage.removeItem(keyFor(path)),
  };
  const files = new Map<string, TFile>();
  return {
    configDir: ".obsidian",
    adapter,
    createFolder: async () => undefined,
    getAbstractFileByPath: (path: string) => files.get(normalizePath(path)) ?? null,
    create: async (path: string, contents: string) => {
      const normalized = normalizePath(path);
      const file = downloadMarkdown(normalized, contents);
      files.set(normalized, file);
      return file;
    },
    modify: async (file: TFile, contents: string) => {
      downloadMarkdown(file.path, contents);
      files.set(normalizePath(file.path), file);
    },
  };
}

export const webApp = new App();

declare global {
  interface Window { moment: { locale: () => string; locale(value: string): void }; }
  interface HTMLElement {
    createEl<K extends keyof HTMLElementTagNameMap>(tag: K, options?: string | ElementOptions): HTMLElementTagNameMap[K];
    createDiv(options?: string | ElementOptions): HTMLDivElement;
    createSpan(options?: string | ElementOptions): HTMLSpanElement;
    empty(): void;
    addClass(classes: string): void;
    removeClass(classes: string): void;
    toggleClass(name: string, force?: boolean): boolean;
    hasClass(name: string): boolean;
    setText(text: string): void;
    setAttr(name: string, value: string | number | boolean): void;
    getAttr(name: string): string | null;
    find(selector: string): Element | null;
    show(): void;
    hide(): void;
    detach(): void;
  }
  interface DocumentFragment {
    createEl<K extends keyof HTMLElementTagNameMap>(tag: K, options?: string | ElementOptions): HTMLElementTagNameMap[K];
    createDiv(options?: string | ElementOptions): HTMLDivElement;
    createSpan(options?: string | ElementOptions): HTMLSpanElement;
    empty(): void;
    addClass(classes: string): void;
    removeClass(classes: string): void;
    toggleClass(name: string, force?: boolean): boolean;
    hasClass(name: string): boolean;
    setText(text: string): void;
    setAttr(name: string, value: string | number | boolean): void;
    getAttr(name: string): string | null;
    find(selector: string): Element | null;
    show(): void;
    hide(): void;
    detach(): void;
  }
}
