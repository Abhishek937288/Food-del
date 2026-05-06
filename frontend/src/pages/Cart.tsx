import React from "react";
import { useNavigate } from "react-router-dom";
import useCart from "../hooks/useCart";
import { StoreContext } from "../context/StoreContext";

const Cart = () => {
  const navigate = useNavigate();
  const { cart, loading, removeFromCart, removing } = useCart();
  const { promoCode, setPromoCode } = React.useContext(StoreContext);
  const [promoInput, setPromoInput] = React.useState(promoCode || "");

  const getTotalCartAmount = () => {
    return cart.reduce((total, item) => total + item.total, 0);
  };

  if (loading) {
    return <div className="text-center mt-10">Loading cart...</div>;
  }

  return (
    <div className="mt-[50px] md:mt-[100px] mb-[50px] animate-fadeIn">
      <div className="w-full">
        <div className="grid grid-cols-[1fr_1.5fr_1fr_1fr_1fr_0.5fr] items-center text-gray-500 text-[max(1vw,12px)] py-[10px]">
          <p>Items</p>
          <p>Title</p>
          <p>Price</p>
          <p>Quantity</p>
          <p>Total</p>
          <p>Remove</p>
        </div>
        <hr className="h-[1px] bg-[#e2e2e2] border-none my-[10px]" />
        {cart.map((item) => (
          <div key={item.id}>
            <div className="grid grid-cols-[1fr_1.5fr_1fr_1fr_1fr_0.5fr] items-center text-black text-[max(1vw,12px)] py-[10px]">
              <img
                src={item.image}
                alt=""
                className="w-[40px] sm:w-[50px] aspect-square object-cover rounded-[5px]"
              />
              <p>{item.name}</p>
              <p>${item.price}</p>
              <p>{item.quantity}</p>
              <p>${item.total}</p>
              <p
                onClick={() => removeFromCart({ foodItemId: item.foodItemId })}
                className="cursor-pointer font-bold text-primary"
              >
                x
              </p>
            </div>
            <hr className="h-[1px] bg-[#e2e2e2] border-none my-[10px]" />
          </div>
        ))}
      </div>
      <div className="mt-[80px] flex flex-col-reverse md:flex-row justify-between gap-[max(12vw,20px)]">
        <div className="flex-1 flex flex-col gap-[20px]">
          <h2 className="text-[24px] font-bold">Cart Total</h2>
          <div>
            <div className="flex justify-between text-[#555] mb-[10px]">
              <p>Subtotal</p>
              <p>${getTotalCartAmount()}</p>
            </div>
            <hr className="h-[1px] bg-[#e2e2e2] border-none" />
            <div className="flex justify-between text-[#555] my-[10px]">
              <p>Delivery fees</p>
              <p>${getTotalCartAmount() === 0 ? 0 : 2}</p>
            </div>
            <hr className="h-[1px] bg-[#e2e2e2] border-none" />
            <div className="flex justify-between text-[#111] font-bold my-[10px]">
              <b>Total</b>
              <b>
                ${getTotalCartAmount() === 0 ? 0 : getTotalCartAmount() + 2}
              </b>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate("/order")}
            disabled={removing}
            className="border-none text-white bg-primary w-full md:w-[max(15vw,200px)] py-[12px] rounded-[4px] cursor-pointer text-[14px] disabled:cursor-not-allowed disabled:opacity-60"
          >
            PROCEED TO CHECKOUT
          </button>
        </div>
        <div className="flex-1">
          <div>
            <p className="text-[#555] mb-[10px]">
              If you have a promo code, enter it here
            </p>
            <div className="mt-[10px] flex justify-between items-center bg-[#eaeaea] rounded-[4px]">
              <input
                type="text"
                placeholder="Promo Code"
                className="bg-transparent border-none outline-none pl-[10px] py-[12px] flex-1 min-w-[150px]"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setPromoCode(promoInput.trim())}
                className="w-[max(10vw,100px)] py-[12px] px-[5px] bg-black border-none text-white rounded-[4px] cursor-pointer"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
