import { createContext, useEffect, useState, ReactNode } from "react";
import axios from "axios";

export const StoreContext = createContext<any>(null);

const StoreContextProvider = (props: { children: ReactNode }) => {
  const [cartItem, setCartItem] = useState<{ [key: string]: number }>({});
  const url = import.meta.env.VITE_BACKEND_URL || "http://localhost:8080";
  const [token, setToken] = useState("");
  const [user, setUser] = useState<any>(null);
  const [food_list, setFoodList] = useState<any[]>([]);
  const [menu_list, setMenuList] = useState<any[]>([]);
  const [promoCode, setPromoCode] = useState<string>("");

  const isAdmin = user?.role === "admin";

  const addToCart = async (itemId: string) => {
    if (!cartItem[itemId]) {
      setCartItem((prev) => ({ ...prev, [itemId]: 1 }));
    } else {
      setCartItem((prev) => ({ ...prev, [itemId]: prev[itemId] + 1 }));
    }
    if (token) {
      try {
        await axios.post(
          url + "/api/cart/add",
          { itemId },
          { headers: { token } },
        );
      } catch (error) {
        console.error("Error adding to cart:", error);
      }
    }
  };

  const removeFromCart = async (itemId: string) => {
    setCartItem((prev) => ({ ...prev, [itemId]: prev[itemId] - 1 }));
    if (token) {
      try {
        await axios.post(
          url + "/api/cart/remove",
          { itemId },
          { headers: { token } },
        );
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

  const loadCartData = async (token?: string) => {
    try {
      const config: any = { withCredentials: true };
      if (token) {
        config.headers = { token };
      }
      const response = await axios.get(url + "/api/cart", config);
      if (response.data.success) {
        const cartData = response.data.data || [];
        const cartMap = cartData.reduce(
          (map: { [key: string]: number }, item: any) => {
            if (item.foodItemId && item.quantity) {
              map[item.foodItemId] = item.quantity;
            }
            return map;
          },
          {},
        );
        setCartItem(cartMap);
      }
    } catch (error) {
      console.error("Error loading cart data:", error);
    }
  };

  useEffect(() => {
    async function loadData() {
      try {
        const response = await axios.get(url + "/api/me", {
          withCredentials: true,
        });
        if (response.data) {
          setUser(response.data);
        }
      } catch (error) {
        console.error("Not logged in");
      }

      const storedToken = localStorage.getItem("token");
      if (storedToken) {
        setToken(storedToken);
        await loadCartData(storedToken);
      } else {
        await loadCartData();
      }
    }
    loadData();
  }, []);

  const contextValue = {
    food_list,
    cartItem,
    setCartItem,
    setFoodList,
    menu_list,
    setMenuList,
    addToCart,
    removeFromCart,
    getTotalCartAmount,
    url,
    token,
    setToken,
    user,
    setUser,
    isAdmin,
    promoCode,
    setPromoCode,
  };

  return (
    <StoreContext.Provider value={contextValue}>
      {props.children}
    </StoreContext.Provider>
  );
};

export default StoreContextProvider;
