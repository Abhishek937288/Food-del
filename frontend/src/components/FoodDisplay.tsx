import React from "react";
import Fooditem from "./Fooditem";
import { FoodItem } from "../types/catalogTypes";

const FoodDisplay = ({
  category,
  foodList,
}: {
  category: string;
  foodList: FoodItem[];
}) => {
  const filteredItems =
    category === "All"
      ? foodList
      : foodList.filter((item) => item.category === category);

  return (
    <section className="mt-16" id="food-display">
      <div className="mb-8 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-primary/80">
              Menu highlights
            </p>
            <h2 className="text-3xl font-semibold text-slate-950 sm:text-4xl">
              Top dishes near you
            </h2>
          </div>
          <p className="max-w-xl text-sm text-slate-600">
            Showing {filteredItems.length} dishes{" "}
            {category !== "All" ? `from ${category}` : ""}. Discover fresh
            favorites and chef specials.
          </p>
        </div>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {filteredItems.map((item) => (
          <Fooditem item={item} key={item._id} />
        ))}
      </div>
    </section>
  );
};

export default FoodDisplay;
