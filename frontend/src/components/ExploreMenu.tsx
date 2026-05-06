import React from "react";
import { MenuItem } from "../types/catalogTypes";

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
    <section
      className="my-16 rounded-[32px] border border-slate-200/40 bg-white/80 p-6 shadow-[0_40px_120px_-70px_rgba(15,23,42,0.5)] backdrop-blur-xl"
      id="explore-menu"
    >
      <div className="mb-8 flex flex-col gap-4">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
          Discover flavors
        </p>
        <h2 className="text-3xl font-bold text-slate-950 sm:text-4xl">
          Explore our menu
        </h2>
        <p className="max-w-3xl text-slate-600 leading-relaxed text-base">
          Browse through categories crafted for every mood — from comfort
          classics to chef-inspired specialties. Tap the category to filter
          dishes instantly.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
              className={`group rounded-[24px] border px-4 py-5 text-left transition-all duration-300 ${active ? "border-slate-900 bg-slate-950/95 shadow-lg shadow-slate-950/10" : "border-slate-200 bg-white hover:border-slate-900/30 hover:bg-slate-50"}`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`relative flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm ${active ? "ring-2 ring-primary" : ""}`}
                >
                  <img
                    className="h-14 w-14 rounded-full object-cover"
                    src={item.menu_image}
                    alt={item.menu_name}
                  />
                </div>
                <div>
                  <h3
                    className={`text-lg font-semibold ${active ? "text-white" : "text-slate-900"}`}
                  >
                    {item.menu_name_display || item.menu_name}
                  </h3>
                  <p
                    className={`text-sm leading-6 ${active ? "text-slate-200" : "text-slate-500"}`}
                  >
                    Tap to view dishes
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default ExploreMenu;
