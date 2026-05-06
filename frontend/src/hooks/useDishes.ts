import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { addDish, updateDish, deleteDish, DishPayload } from "../lib/api/catalogApi";
import toast from "react-hot-toast";

type ApiResponse = {
    success: boolean;
    message?: string;
};

const resolveErrorMessage = (error: unknown) => {
    if (error instanceof AxiosError) {
        return (error.response?.data as { message?: string } | undefined)?.message || error.message;
    }
    return "Something went wrong";
};

export const useDishes = () => {
    const queryClient = useQueryClient();

    const addDishMutation = useMutation({
        mutationFn: addDish,
        onSuccess: (data: ApiResponse) => {
            if (data.success) {
                toast.success("Dish added successfully!");
                queryClient.invalidateQueries({ queryKey: ["catalog"] });
            } else {
                toast.error(data.message || "Failed to add dish");
            }
        },
        onError: (error) => {
            toast.error(resolveErrorMessage(error));
        }
    });

    const updateDishMutation = useMutation({
        mutationFn: ({ id, dishData }: { id: string, dishData: DishPayload }) => updateDish(id, dishData),
        onSuccess: (data: ApiResponse) => {
            if (data.success) {
                toast.success("Dish updated successfully!");
                queryClient.invalidateQueries({ queryKey: ["catalog"] });
            } else {
                toast.error(data.message || "Failed to update dish");
            }
        },
        onError: (error) => {
            toast.error(resolveErrorMessage(error));
        }
    });

    const deleteDishMutation = useMutation({
        mutationFn: deleteDish,
        onSuccess: (data: ApiResponse) => {
            if (data.success) {
                toast.success("Dish deleted successfully!");
                queryClient.invalidateQueries({ queryKey: ["catalog"] });
            } else {
                toast.error(data.message || "Failed to delete dish");
            }
        },
        onError: (error) => {
            toast.error(resolveErrorMessage(error));
        }
    });

    return {
        addDish: addDishMutation.mutate,
        isAdding: addDishMutation.isPending,
        addError: addDishMutation.isError,
        
        updateDish: updateDishMutation.mutate,
        isUpdating: updateDishMutation.isPending,
        updateError: updateDishMutation.isError,
        
        deleteDish: deleteDishMutation.mutate,
        isDeleting: deleteDishMutation.isPending,
        deleteError: deleteDishMutation.isError
    };
};
