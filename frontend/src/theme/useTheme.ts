import { useSyncExternalStore } from "react";
import { DEFAULT_THEME, isThemeId, THEME_STORAGE_KEY, ThemeId } from "./themes";

// <html data-theme> is the single source of truth.
const root = document.documentElement;
const listeners = new Set<() => void>();

const getTheme = (): ThemeId =>
  isThemeId(root.dataset.theme) ? root.dataset.theme : DEFAULT_THEME;

const applyTheme = (theme: ThemeId) => {
  root.dataset.theme = theme;
  listeners.forEach((listener) => listener());
};

export const setTheme = (theme: ThemeId) => {
  applyTheme(theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be blocked. The theme still applies until the page reloads.
  }
};

// Keep other open tabs in step.
window.addEventListener("storage", (event) => {
  if (event.key === THEME_STORAGE_KEY) {
    applyTheme(isThemeId(event.newValue) ? event.newValue : DEFAULT_THEME);
  }
});

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useTheme = () => {
  const theme = useSyncExternalStore(subscribe, getTheme);
  return { theme, setTheme };
};
