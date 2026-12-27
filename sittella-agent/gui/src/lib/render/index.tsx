import { renderApp } from "./RenderApp";
import { type Config } from "../../features/Config/configSlice";
import "./web.css";

export { renderApp } from "./RenderApp";

if (__SITTELLA_CHAT_VERSION__) {
  window.__SITTELLA_CHAT_VERSION__ = __SITTELLA_CHAT_VERSION__;
}

export function render(element: HTMLElement, config: Partial<Config>) {
  renderApp(element, config);
}
