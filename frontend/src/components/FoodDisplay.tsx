import React, { useRef, useState } from "react";
import Fooditem from "./Fooditem";
import { FoodItem } from "../types/catalogTypes";
import { useDishes } from "../hooks/useDishes";
import DishForm from "./DishForm";
import { Plus } from "lucide-react";
import { DishPayload } from "../lib/api/catalogApi";
import { useSession } from "../lib/authClient";

const FoodDisplay = ({
  category,
  foodList,
}: {
  category: string;
  foodList: FoodItem[];
}) => {
  const { data: session } = useSession();
  const isAdmin = (session?.user as { role?: string } | undefined)?.role === "admin";
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  
  const {
    addDish,
    updateDish,
    deleteDish,
    isAdding,
    isUpdating: isUpdatingMutation,
    isDeleting,
    addError,
    updateError,
    deleteError,
  } = useDishes();

  const isAdminMutationLoading = isAdding || isUpdatingMutation || isDeleting;
  const adminInFlightRef = useRef(false);

  const filteredItems =
    category === "All"
      ? foodList
      : foodList.filter((item) => item.category === category);

  const onFormSubmit = (dishData: DishPayload) => {
    if (adminInFlightRef.current || isAdminMutationLoading) return;
    adminInFlightRef.current = true;
    if (editingItem) {
        updateDish({ id: editingItem.id, dishData }, {
            onSuccess: () => {
                setShowForm(false);
                setEditingItem(null);
                adminInFlightRef.current = false;
            },
            onError: () => {
                adminInFlightRef.current = false;
            }
        });
    } else {
        addDish(dishData, {
            onSuccess: () => {
                setShowForm(false);
                adminInFlightRef.current = false;
            },
            onError: () => {
                adminInFlightRef.current = false;
            }
        });
    }
  };

  const onDeleteClick = (id: string) => {
    if (adminInFlightRef.current || isAdminMutationLoading) return;
    if (window.confirm("Are you sure you want to delete this dish?")) {
        adminInFlightRef.current = true;
        deleteDish(id, {
          onSuccess: () => {
            adminInFlightRef.current = false;
          },
          onError: () => {
            adminInFlightRef.current = false;
          },
        });
    }
  };

  return (
    <section className="mt-16" id="food-display">
      <div className="mb-8 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-primary/80">
              Menu highlights
            </p>
            <h2 className="text-3xl font-semibold text-slate-950 sm:text-4xl">
              Top dishes near you
            </h2>
          </div>
          <p className="max-w-xl text-sm text-slate-600">
            Showing {filteredItems.length} dishes{" "}
            {category !== "All" ? `from ${category}` : ""}. Discover fresh
            favorites and chef specials.
          </p>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {filteredItems.map((item) => (
          <Fooditem 
            item={item} 
            key={item.id} 
            onEdit={(item) => { setEditingItem(item); setShowForm(true); }}
            onDelete={onDeleteClick}
            adminMutationLoading={isAdminMutationLoading}
          />
        ))}
      </div>

      {isAdmin && (
        <div className="mt-12 flex flex-col items-center gap-4 pb-8">
            <button 
                onClick={() => { setEditingItem(null); setShowForm(true); }}
                disabled={isAdminMutationLoading}
                className="flex items-center gap-2 px-8 py-4 bg-slate-950 text-white font-bold rounded-full hover:bg-slate-800 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <Plus size={20} />
                {isAdding ? "ADDING..." : "ADD NEW DISH"}
            </button>
            {(isUpdatingMutation || isDeleting) && <p className="text-sm text-slate-500 animate-pulse">Updating catalog...</p>}
            {(addError || updateError || deleteError) && (
              <p className="text-sm text-red-600">Failed to update catalog. Please try again.</p>
            )}
        </div>
      )}

      <DishForm 
        show={showForm} 
        setShow={setShowForm} 
        onSubmit={onFormSubmit}
        initialData={editingItem}
        isUpdating={!!editingItem}
        isSubmitting={isAdding || isUpdatingMutation}
      />
    </section>
  );
};

export default FoodDisplay;
