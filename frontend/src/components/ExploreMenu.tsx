import React from "react";
import { MenuItem } from "../types/catalogTypes";
import { ChevronRight } from "lucide-react";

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
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
            Browse categories
          </p>
          <h2 className="text-3xl font-bold text-slate-950 sm:text-4xl">
            Explore our menu
          </h2>
          <p className="max-w-lg text-sm leading-relaxed text-slate-500">
            From comfort classics to chef-inspired specialties — tap a category to
            filter dishes instantly.
          </p>
        </div>
        {category !== "All" && (
          <button
            onClick={() => setCategory("All")}
            className="flex items-center gap-1 text-sm font-medium text-primary hover:underline self-start sm:self-auto"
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
          className={`shrink-0 flex flex-col items-center gap-2 rounded-2xl border px-5 py-4 transition-all duration-200 w-28 sm:w-auto ${
            category === "All"
              ? "border-primary bg-primary text-white shadow-lg shadow-primary/30"
              : "border-slate-200 bg-white text-slate-700 hover:border-primary/40 hover:bg-primary/5"
          }`}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 text-2xl">
            🍽️
          </div>
          <span className="text-sm font-semibold">All</span>
          <span className={`text-xs ${category === "All" ? "text-white/70" : "text-slate-400"}`}>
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
              className={`shrink-0 flex flex-col items-center gap-2 rounded-2xl border px-5 py-4 transition-all duration-200 w-28 sm:w-auto ${
                active
                  ? "border-primary bg-primary text-white shadow-lg shadow-primary/30"
                  : "border-slate-200 bg-white text-slate-700 hover:border-primary/40 hover:bg-primary/5"
              }`}
            >
              <div
                className={`relative flex h-12 w-12 items-center justify-center rounded-full overflow-hidden ${active ? "ring-2 ring-white/40" : "ring-1 ring-slate-100"}`}
              >
                <img
                  className="h-12 w-12 object-cover"
                  src={item.menu_image}
                  alt={item.menu_name}
                />
              </div>
              <span className="text-sm font-semibold leading-tight text-center">
                {item.menu_name_display || item.menu_name}
              </span>
              <span className={`text-xs ${active ? "text-white/70" : "text-slate-400"}`}>
                Tap to filter
              </span>
            </button>
          );
        })}
      </div>

      <hr className="mt-10 border-slate-100" />
    </section>
  );
};

export default ExploreMenu;
