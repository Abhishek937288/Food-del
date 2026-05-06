import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addToCart as addToCartApi,
  getCart,
  removeFromCart as removeFromCartApi,
} from "../lib/api/cartApi";
import { AddToCartRequest } from "../types/cartTypes";

const useCart = () => {
  const queryClient = useQueryClient();

  const cartQuery = useQuery({
    queryKey: ["cart"],
    queryFn: getCart,
  });

  const addToCartMutation = useMutation({
    mutationFn: addToCartApi,
    onSuccess: () => {
      // Refetch cart after adding
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });

  const removeFromCartMutation = useMutation({
    mutationFn: removeFromCartApi,
    onSuccess: () => {
      // Refetch cart after removing
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });

  return {
    cart: cartQuery.data || [],
    loading: cartQuery.isLoading,
    error: cartQuery.isError,
    success: cartQuery.isSuccess,
    errorMessage: cartQuery.error?.message || "Oops something went wrong",
    refetch: cartQuery.refetch,
    addToCart: addToCartMutation.mutate,
    adding: addToCartMutation.isPending,
    addError: addToCartMutation.isError,
    addErrorMessage:
      addToCartMutation.error?.message || "Failed to add to cart",
    removeFromCart: removeFromCartMutation.mutate,
    removing: removeFromCartMutation.isPending,
    removeError: removeFromCartMutation.isError,
    removeErrorMessage:
      removeFromCartMutation.error?.message || "Failed to remove from cart",
  };
};

export default useCart;
