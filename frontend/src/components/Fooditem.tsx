import React, { useContext } from "react";
import { assets } from "../assets/assets";
import { StoreContext } from "../context/StoreContext";

const Fooditem = ({ item }: { item: any }) => {
  const { cartItem, addToCart, removeFromCart } = useContext(StoreContext);
  const { _id: id, name, price, description, image } = item;
  
  return (
    <div className="w-full m-auto rounded-[15px] shadow-[0px_0px_10px_#00000015] transition-all duration-300 animate-fadeIn hover:shadow-lg">
      <div className="relative">
        <img className="w-full rounded-t-[15px] aspect-[4/3] object-cover" src={image} alt={name} />
        {!cartItem[id] ? (
          <img
            className="w-[35px] absolute bottom-[15px] right-[15px] cursor-pointer rounded-full"
            onClick={() => addToCart(id)}
            src={assets.add_icon_white}
            alt="add"
          />
        ) : (
          <div className="absolute bottom-[15px] right-[15px] flex items-center gap-[10px] p-[6px] rounded-[50px] bg-white shadow-sm">
            <img
              className="w-[30px] cursor-pointer"
              onClick={() => removeFromCart(id)}
              src={assets.remove_icon_red}
              alt="remove"
            />
            <p className="text-[16px] font-medium">{cartItem[id]}</p>
            <img
              className="w-[30px] cursor-pointer"
              onClick={() => addToCart(id)}
              src={assets.add_icon_green}
              alt="add"
            />
          </div>
        )}
      </div>
      <div className="p-[20px]">
        <div className="flex justify-between items-center mb-[10px]">
          <p className="text-[20px] font-medium">{name}</p>
          <img src={assets.rating_starts} alt="rating" className="w-[70px]" />
        </div>
        <p className="text-[#676767] text-[14px] leading-snug mb-[10px]">{description}</p>
        <p className="text-primary text-[22px] font-medium m-0">${price}</p>
      </div>
    </div>
  );
};

export default Fooditem;
