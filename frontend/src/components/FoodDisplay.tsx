import React from "react";
import Fooditem from "./Fooditem";
import { FoodItem } from "../types/catalogTypes";

const FoodDisplay = ({ category, foodList }: { category: string, foodList: FoodItem[] }) => {
  const filteredItems =
    category === "All" 
      ? foodList
      : foodList.filter((item) => item.category === category);

  return (
    <div className="mt-[30px]" id="food-display">
      <h2 className="text-[max(2vw,24px)] font-semibold">Top dishes near you</h2>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] mt-[30px] gap-[30px] gap-y-[50px]">
          {filteredItems.map((item) => (
          <Fooditem item={item} key={item._id} />
        ))}
      </div>
    </div>
  );
};

export default FoodDisplay;
