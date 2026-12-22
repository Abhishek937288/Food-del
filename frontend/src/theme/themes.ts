// Names and descriptions only. The colours for each id live in themes.css.
export const THEMES = [
  { id: "classic", name: "Classic Tomato", description: "Tomato red, cream and green" },
  { id: "basil", name: "Basil Garden", description: "Sage and forest green" },
  { id: "sun-dried", name: "Sun-Dried Tomato", description: "Brick red, beige and gold" },
  { id: "cherry", name: "Cherry Tomato", description: "Cherry red and blush pink" },
  { id: "noir", name: "Tomato Noir", description: "Charcoal dark mode" },
  { id: "italian", name: "Italian Kitchen", description: "Italian red, olive and ivory" },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

export const DEFAULT_THEME: ThemeId = "classic";

// index.html reads the same key before the first paint. Keep them in sync.
export const THEME_STORAGE_KEY = "tomato-theme";

export const isThemeId = (value: unknown): value is ThemeId =>
  THEMES.some((theme) => theme.id === value);
