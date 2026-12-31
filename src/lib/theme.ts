export const THEME_KEY = "rankboost:theme";
export const THEMES = ["light", "dark", "system"] as const;
export type Theme = (typeof THEMES)[number];
export const THEME_COLOR = { light: "#f4f1ff", dark: "#12163a" };

/**
 * Runs in <head> before the first paint, so the page never flashes the wrong theme.
 * It stays active: a change of device setting, or of the choice in another tab, applies at once.
 */
export const THEME_SCRIPT = `(function(){var m=matchMedia("(prefers-color-scheme: dark)"),c=${JSON.stringify(THEME_COLOR)};function a(){var p;try{p=localStorage.getItem("${THEME_KEY}")}catch(e){}var t=p==="light"||p==="dark"?p:m.matches?"dark":"light";document.documentElement.dataset.theme=t;document.querySelectorAll('meta[name="theme-color"]').forEach(function(e){e.content=c[t]})}a();m.addEventListener("change",a);addEventListener("storage",a);addEventListener("${THEME_KEY}",a);addEventListener("DOMContentLoaded",a)})()`;
