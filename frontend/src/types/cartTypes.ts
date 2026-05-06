export interface CartItem {
  id: string;
  foodItemId: string;
  name: string;
  image: string;
  price: number;
  description: string;
  category: string;
  quantity: number;
  total: number;
}

export interface AddToCartRequest {
  foodItemId: string;
  quantity?: number;
}
