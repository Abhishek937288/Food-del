import { CartItem, AddToCartRequest } from "../../types/cartTypes";
import { getAuthToken } from "../authClient";

const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:8080";

const authHeaders = (): Record<string, string> => {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};

export const addToCart = async (data: AddToCartRequest): Promise<void> => {
  const response = await fetch(`${backendUrl}/api/cart/add`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Please login to add items to cart");
    }
    throw new Error("Unable to add item to cart");
  }

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.message || "Unable to add item to cart");
  }
};

export const removeFromCart = async (data: AddToCartRequest): Promise<void> => {
  const response = await fetch(`${backendUrl}/api/cart/remove`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Please login to modify cart");
    }
    throw new Error("Unable to remove item from cart");
  }

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.message || "Unable to remove item from cart");
  }
};

export const getCart = async (): Promise<CartItem[]> => {
  const response = await fetch(`${backendUrl}/api/cart`, {
    headers: authHeaders(),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Please login to view cart");
    }
    throw new Error("Unable to load cart");
  }

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.message || "Unable to load cart");
  }

  return result.data;
};
