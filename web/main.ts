import QiaomuPlugin from "../src/main";
import { webApp } from "./obsidian-shim";
import manifestRaw from "../manifest.json";

async function start(): Promise<void> {
  const queryLang = new URLSearchParams(location.search).get("lang");
  const storedLang = localStorage.getItem("qiaomu-ui-learn:lang");
  const selectedLang = queryLang === "zh" || queryLang === "en"
    ? queryLang
    : storedLang === "zh" || storedLang === "en"
      ? storedLang
      : navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
  window.moment.locale(selectedLang);
  document.documentElement.lang = selectedLang;

  const plugin = new QiaomuPlugin(webApp, JSON.parse(manifestRaw));
  await plugin.onload();
  const registered = plugin.registeredViews.entries().next().value;
  if (!registered) throw new Error("The gallery view did not register.");
  const [viewType, factory] = registered;
  const view = factory({} as never);
  const appRoot = document.querySelector<HTMLElement>("#app");
  if (!appRoot) throw new Error("Missing #app mount point.");
  appRoot.replaceChildren(view.containerEl);
  await view.onOpen();
  (view.leaf as { view?: unknown }).view = view;
  document.title = "Qiaomu UI Learn";
  document.body.dataset.view = viewType;
  if (queryLang === "zh" || queryLang === "en") localStorage.setItem("qiaomu-ui-learn:lang", queryLang);
}

start().catch((error) => {
  console.error("Qiaomu UI Learn failed to start", error);
  const root = document.querySelector<HTMLElement>("#app");
  if (root) root.textContent = "Could not start Qiaomu UI Learn. See the browser console for details.";
});
