import React, { useEffect, useRef, useState } from "react";
import Fooditem from "./Fooditem";
import { FoodItem } from "../types/catalogTypes";
import { useDishes } from "../hooks/useDishes";
import DishForm from "./DishForm";
import { Plus, ChefHat } from "lucide-react";
import { DishPayload } from "../lib/api/catalogApi";
import { useSession } from "../lib/authClient";

const FoodDisplay = ({
  category,
  foodList,
  searchQuery,
  searchTargetId,
  clearSearchTargetId,
}: {
  category: string;
  foodList: FoodItem[];
  searchQuery?: string;
  searchTargetId?: string | null;
  clearSearchTargetId?: () => void;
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

  // Scroll to target item when searchTargetId changes
  useEffect(() => {
    if (!searchTargetId) return;
    const timer = setTimeout(() => {
      const el = document.querySelector(`[data-food-id="${searchTargetId}"]`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.classList.add("ring-2", "ring-primary", "ring-offset-2", "rounded-2xl");
        setTimeout(() => {
          el.classList.remove("ring-2", "ring-primary", "ring-offset-2", "rounded-2xl");
        }, 2000);
      }
      clearSearchTargetId?.();
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTargetId, clearSearchTargetId]);

  // First filter by search query
  const searchFiltered = searchQuery
    ? foodList.filter(
        (item) =>
          item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.category?.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : foodList;

  // When searching, show all matches across categories; otherwise filter by category
  const filtered = searchQuery
    ? searchFiltered
    : category === "All"
      ? searchFiltered
      : searchFiltered.filter((item) => item.category === category);

  // Group by category
  const grouped: Record<string, FoodItem[]> = {};
  filtered.forEach((item) => {
    const cat = item.category || "Other";
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(item);
  });
  const groupEntries = Object.entries(grouped);

  const onFormSubmit = (dishData: DishPayload) => {
    if (adminInFlightRef.current || isAdminMutationLoading) return;
    adminInFlightRef.current = true;
    if (editingItem) {
      updateDish(
        { id: editingItem.id, dishData },
        {
          onSuccess: () => {
            setShowForm(false);
            setEditingItem(null);
            adminInFlightRef.current = false;
          },
          onError: () => {
            adminInFlightRef.current = false;
          },
        },
      );
    } else {
      addDish(dishData, {
        onSuccess: () => {
          setShowForm(false);
          adminInFlightRef.current = false;
        },
        onError: () => {
          adminInFlightRef.current = false;
        },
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
    <section className="mt-12" id="food-display">
      {/* Section header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
            {searchQuery ? "Search results" : category !== "All" ? category : "Menu highlights"}
          </p>
          <h2 className="text-3xl font-bold text-slate-950 sm:text-4xl">
            {searchQuery
              ? `Results for "${searchQuery}"`
              : category !== "All"
              ? `${category} dishes`
              : "Top dishes near you"}
          </h2>
        </div>
        <p className="text-sm text-slate-500">
          {filtered.length} {filtered.length === 1 ? "dish" : "dishes"} found
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-20 text-center">
          <ChefHat className="h-10 w-10 text-slate-300" />
          <p className="text-base font-semibold text-slate-600">No dishes found</p>
          <p className="text-sm text-slate-400 max-w-sm">
            {searchQuery
              ? `No results for "${searchQuery}". Try a different keyword or browse by category.`
              : "Try selecting a different category"}
          </p>
        </div>
      ) : category !== "All" ? (
        // Single category — flat grid
        <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <Fooditem
              item={item}
              key={item.id}
              onEdit={(item) => {
                setEditingItem(item);
                setShowForm(true);
              }}
              onDelete={onDeleteClick}
              adminMutationLoading={isAdminMutationLoading}
            />
          ))}
        </div>
      ) : (
        // All categories — grouped sections
        <div className="space-y-14">
          {groupEntries.map(([cat, items]) => (
            <div key={cat}>
              {/* Category heading */}
              <div className="mb-5 flex items-center gap-4">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{cat}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{items.length} items</p>
                </div>
                <div className="flex-1 h-px bg-slate-100" />
              </div>
              <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((item) => (
                  <Fooditem
                    item={item}
                    key={item.id}
                    onEdit={(item) => {
                      setEditingItem(item);
                      setShowForm(true);
                    }}
                    onDelete={onDeleteClick}
                    adminMutationLoading={isAdminMutationLoading}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Admin add button */}
      {isAdmin && (
        <div className="mt-12 flex flex-col items-center gap-3 pb-8">
          <button
            onClick={() => {
              setEditingItem(null);
              setShowForm(true);
            }}
            disabled={isAdminMutationLoading}
            className="flex items-center gap-2 rounded-full bg-slate-950 px-8 py-4 text-sm font-bold text-white shadow-xl transition hover:bg-slate-800 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus size={18} />
            {isAdding ? "Adding..." : "Add new dish"}
          </button>
          {(isUpdatingMutation || isDeleting) && (
            <p className="text-sm text-slate-500 animate-pulse">Updating catalog...</p>
          )}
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
