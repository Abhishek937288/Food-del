import { useEffect, useRef, useState } from "react";
import { Check, Palette } from "lucide-react";
import { ThemeId, THEMES } from "../theme/themes";
import { useTheme } from "../theme/useTheme";
import { TomatoIcon } from "./TomatoIcon";

// data-theme makes this small dish card use that theme's real tokens.
const ThemePreview = ({ id }: { id: ThemeId }) => (
  <span
    data-theme={id}
    aria-hidden="true"
    className="block overflow-hidden rounded-xl border border-line bg-page p-2"
  >
    <span className="block overflow-hidden rounded-lg border border-line bg-surface">
      <span className="flex h-9 items-center justify-center bg-tint">
        <TomatoIcon className="h-7 w-7" />
      </span>
      <span className="flex items-center justify-between p-1.5">
        <span className="h-1.5 w-6 rounded-full bg-ink" />
        <span className="flex gap-1">
          <span className="h-3 w-3 rounded-full bg-leaf" />
          <span className="h-3 w-3 rounded-full bg-selected" />
          <span className="h-3 w-3 rounded-full bg-brand" />
        </span>
      </span>
    </span>
  </span>
);

// Radio inputs give arrow-key and screen reader support for free.
export const ThemeOptions = ({ name }: { name: string }) => {
  const { theme, setTheme } = useTheme();

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-bold text-ink">Choose a theme</legend>
      <div className="grid grid-cols-2 gap-2 min-[420px]:grid-cols-3">
        {THEMES.map(({ id, name: label, description }) => (
          <label
            key={id}
            title={description}
            className="relative cursor-pointer rounded-2xl border-2 border-transparent p-1.5 transition-colors hover:bg-surface-soft has-checked:border-tomato has-checked:bg-tint has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
          >
            <input
              type="radio"
              name={name}
              value={id}
              checked={theme === id}
              onChange={() => setTheme(id)}
              className="sr-only"
            />
            <ThemePreview id={id} />
            <span className="mt-1.5 block text-center text-xs font-semibold leading-tight text-ink">
              {label}
            </span>
            {theme === id && (
              <span className="absolute right-0 top-0 flex h-5 w-5 items-center justify-center rounded-full bg-brand text-on-brand">
                <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
              </span>
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
};

export const ThemeMenu = () => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative hidden md:block">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label="Change theme"
        title="Change theme"
        className="flex items-center justify-center rounded-full border border-line p-2 text-ink-soft transition-colors hover:border-line-strong hover:text-ink"
      >
        <Palette className="h-5 w-5" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-[380px] rounded-2xl border border-line bg-surface p-4 shadow-xl shadow-shade/20">
          <ThemeOptions name="theme" />
        </div>
      )}
    </div>
  );
};
