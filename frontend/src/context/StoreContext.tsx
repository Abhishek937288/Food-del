import { createContext, useEffect, useState, ReactNode } from "react";
import axios from "axios";
import { getAuthToken } from "../lib/authClient";

export const StoreContext = createContext<any>(null);

const StoreContextProvider = (props: { children: ReactNode }) => {
  const [cartItem, setCartItem] = useState<{ [key: string]: number }>({});
  const url = import.meta.env.VITE_BACKEND_URL || "http://localhost:8080";
  const [user, setUser] = useState<any>(null);
  const [food_list, setFoodList] = useState<any[]>([]);
  const [menu_list, setMenuList] = useState<any[]>([]);
  const [promoCode, setPromoCode] = useState<string>("");

  const isAdmin = user?.role === "admin";

  const authHeaders = (): { Authorization?: string } => {
    const token = getAuthToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const addToCart = async (itemId: string) => {
    if (!cartItem[itemId]) {
      setCartItem((prev) => ({ ...prev, [itemId]: 1 }));
    } else {
      setCartItem((prev) => ({ ...prev, [itemId]: prev[itemId] + 1 }));
    }
    if (getAuthToken()) {
      try {
        await axios.post(
          url + "/api/cart/add",
          { itemId },
          { headers: authHeaders() },
        );
      } catch (error) {
        console.error("Error adding to cart:", error);
      }
    }
  };

  const removeFromCart = async (itemId: string) => {
    setCartItem((prev) => ({ ...prev, [itemId]: prev[itemId] - 1 }));
    if (getAuthToken()) {
      try {
        await axios.post(
          url + "/api/cart/remove",
          { itemId },
          { headers: authHeaders() },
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

  const loadCartData = async () => {
    if (!getAuthToken()) return;
    try {
      const response = await axios.get(url + "/api/cart", {
        headers: authHeaders(),
      });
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
          headers: authHeaders(),
        });
        if (response.data) {
          setUser(response.data);
        }
      } catch {
        console.error("Not logged in");
      }

      await loadCartData();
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
