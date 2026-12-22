import React from "react";
import { MenuItem } from "../types/catalogTypes";
import { Check, ChevronRight } from "lucide-react";
import { TomatoIcon, TomatoLeaf } from "./TomatoIcon";

const ExploreMenu = ({
  category,
  setCategory,
  menuList,
}: {
  category: string;
  setCategory: React.Dispatch<React.SetStateAction<string>>;
  menuList: MenuItem[];
}) => {
  return (
    <section id="explore-menu" className="mt-16 scroll-mt-20">
      {/* Section header */}
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-text">
            Browse categories
          </p>
          <h2 className="text-3xl font-bold text-ink sm:text-4xl">
            Explore our menu
          </h2>
          <p className="max-w-lg text-sm leading-relaxed text-ink-muted">
            From comfort classics to chef-inspired specialties — tap a category to
            filter dishes instantly.
          </p>
        </div>
        {category !== "All" && (
          <button
            onClick={() => setCategory("All")}
            className="flex items-center gap-1 text-sm font-medium text-brand-text hover:underline self-start sm:self-auto"
          >
            Clear filter <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Category cards — horizontal scroll on mobile, grid on larger */}
      <div className="flex gap-3 overflow-x-auto pb-3 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0 lg:grid-cols-5 custom-scrollbar">
        {/* "All" card */}
        <button
          type="button"
          onClick={() => setCategory("All")}
          aria-pressed={category === "All"}
          className={`group relative shrink-0 flex flex-col items-center gap-2 rounded-3xl border px-4 pb-4 pt-6 transition-all duration-200 w-28 sm:w-auto ${
            category === "All"
              ? "border-selected bg-selected text-on-selected shadow-lg shadow-shade/30"
              : "border-line bg-tint text-ink motion-safe:hover:-translate-y-0.5 hover:border-tomato"
          }`}
        >
          {category === "All" && (
            <Check className="absolute right-3 top-3 h-4 w-4" strokeWidth={3} aria-hidden="true" />
          )}
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface">
            <TomatoIcon className="h-11 w-11" />
          </div>
          <span className="text-sm font-semibold">All</span>
          <span className={`text-xs ${category === "All" ? "text-on-selected" : "text-ink-muted"}`}>
            Everything
          </span>
        </button>

        {menuList.map((item, index) => {
          const active = category === item.menu_name;
          return (
            <button
              key={index}
              type="button"
              onClick={() =>
                setCategory((prev) =>
                  prev === item.menu_name ? "All" : item.menu_name,
                )
              }
              aria-pressed={active}
              className={`group relative shrink-0 flex flex-col items-center gap-2 rounded-3xl border px-4 pb-4 pt-6 transition-all duration-200 w-28 sm:w-auto ${
                active
                  ? "border-selected bg-selected text-on-selected shadow-lg shadow-shade/30"
                  : "border-line bg-tint text-ink motion-safe:hover:-translate-y-0.5 hover:border-tomato"
              }`}
            >
              {active && (
                <Check className="absolute right-3 top-3 h-4 w-4" strokeWidth={3} aria-hidden="true" />
              )}
              <div className="relative h-16 w-16">
                <img
                  className={`h-full w-full rounded-full border-2 border-surface object-cover ring-2 ${active ? "ring-on-selected" : "ring-tomato"}`}
                  src={item.menu_image}
                  alt=""
                />
                <TomatoLeaf className="absolute -top-3 left-1/2 w-7 -translate-x-1/2 transition-transform duration-300 motion-safe:group-hover:rotate-12" />
              </div>
              <span className="text-sm font-semibold leading-tight text-center">
                {item.menu_name_display || item.menu_name}
              </span>
              <span className={`text-xs ${active ? "text-on-selected" : "text-ink-muted"}`}>
                {active ? "Selected" : "Tap to filter"}
              </span>
            </button>
          );
        })}
      </div>

      <hr className="mt-10 border-line" />
    </section>
  );
};

export default ExploreMenu;
