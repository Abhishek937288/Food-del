import { createContext, useEffect, useState, ReactNode } from "react";
import axios from "axios";

export const StoreContext = createContext<any>(null);

const StoreContextProvider = (props: { children: ReactNode }) => {
  const [cartItem, setCartItem] = useState<{ [key: string]: number }>({});
  const url = "http://localhost:4000";
  const [token, setToken] = useState("");
  const [food_list, setFoodList] = useState<any[]>([]);

  const addToCart = async (itemId: string) => {
    if (!cartItem[itemId]) {
      setCartItem((prev) => ({ ...prev, [itemId]: 1 }));
    } else {
      setCartItem((prev) => ({ ...prev, [itemId]: prev[itemId] + 1 }));
    }
    if (token) {
        try {
            await axios.post(url + "/api/cart/add", { itemId }, { headers: { token } });
        } catch (error) {
            console.error("Error adding to cart:", error);
        }
    }
  };

  const removeFromCart = async (itemId: string) => {
    setCartItem((prev) => ({ ...prev, [itemId]: prev[itemId] - 1 }));
    if (token) {
        try {
            await axios.post(url + "/api/cart/remove", { itemId }, { headers: { token } });
        } catch (error) {
            console.error("Error removing from cart:", error);
        }
    }
  };

  const getTotalCartAmount = () => {
    let totalAmount = 0;
    for (const item in cartItem) {
      if (cartItem[item] > 0) {
        const itemInfo = food_list.find((product) => product._id === item);
        if (itemInfo) {
          totalAmount += itemInfo.price * cartItem[item];
        }
      }
    }
    return totalAmount;
  };

  const loadCartData = async (token: string) => {
    try {
      const response = await axios.post(url + "/api/cart/get", {}, { headers: { token } });
      if (response.data.success) {
        setCartItem(response.data.cartData);
      }
    } catch (error) {
      console.error("Error loading cart data:", error);
    }
  };

  useEffect(() => {
    async function loadData() {
      const storedToken = localStorage.getItem("token");
      if (storedToken) {
        setToken(storedToken);
        await loadCartData(storedToken);
      }
    }
    loadData();
  }, []);

  const contextValue = {
    food_list,
    cartItem,
    setCartItem,
    setFoodList,
    addToCart,
    removeFromCart,
    getTotalCartAmount,
    url,
    token,
    setToken
  };

  return (
    <StoreContext.Provider value={contextValue}>
      {props.children}
    </StoreContext.Provider>
  );
};

export default StoreContextProvider;
