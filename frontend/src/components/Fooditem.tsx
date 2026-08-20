import React from "react";
import { useNavigate } from "react-router-dom";
import { Minus, Plus, Pencil, Trash2, Star } from "lucide-react";
import { useSession } from "../lib/authClient";
import useCart from "../hooks/useCart";
import { FoodItem } from "../types/catalogTypes";

const Fooditem = ({
  item,
  onEdit,
  onDelete,
  adminMutationLoading,
}: {
  item: FoodItem;
  onEdit?: (item: FoodItem) => void;
  onDelete?: (id: string) => void;
  adminMutationLoading?: boolean;
}) => {
  const navigate = useNavigate();
  const { data: session, isPending: sessionLoading } = useSession();
  const { cart, addToCart, adding, removeFromCart, removing } = useCart();

  const isAdmin = (session?.user as { role?: string } | undefined)?.role === "admin";
  const { id, _id, name, price, description, image } = item;
  const itemId = id || _id;

  const cartItem = cart.find((c) => c.foodItemId === itemId);
  const quantity = cartItem?.quantity || 0;

  const handleAddToCart = () => {
    if (sessionLoading) return;
    if (!session) {
      navigate("/login");
      return;
    }
    addToCart({ foodItemId: itemId });
  };

  // Deterministic pseudo-rating from name
  const rating = (
    ((name.charCodeAt(0) + name.charCodeAt(name.length - 1)) % 10) * 0.1 + 4.1
  ).toFixed(1);

  return (
    <article data-food-id={itemId} className="group flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-slate-200">
      {/* Fixed-height image container */}
      <div className="relative h-48 w-full overflow-hidden shrink-0">
        <img
          src={image}
          alt={name}
          className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        {/* Top gradient */}
        <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-slate-950/30 to-transparent" />

        {/* Price badge top-right */}
        <div className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-sm font-bold text-slate-900 shadow-sm backdrop-blur-sm">
          ₹{price}
        </div>

        {/* Rating badge bottom-left */}
        <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-sm backdrop-blur-sm">
          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
          {rating}
        </div>

        {/* Admin controls bottom-right */}
        {isAdmin && (
          <div className="absolute bottom-3 right-3 flex gap-1.5">
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (!adminMutationLoading) onEdit?.(item);
              }}
              disabled={adminMutationLoading}
              className="rounded-full bg-white/90 p-1.5 text-blue-600 shadow-md transition hover:bg-white hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Pencil size={13} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (!adminMutationLoading) onDelete?.(itemId);
              }}
              disabled={adminMutationLoading}
              className="rounded-full bg-white/90 p-1.5 text-red-600 shadow-md transition hover:bg-white hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Trash2 size={13} />
            </button>
          </div>
        )}
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex-1">
          <h3 className="text-sm font-bold text-slate-900 leading-snug">{name}</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-500 line-clamp-2">
            {description}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
          <span className="text-sm font-bold text-slate-900">₹{price}</span>

          {quantity > 0 ? (
            <div className="flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => removeFromCart({ foodItemId: itemId })}
                disabled={removing || sessionLoading}
                className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:opacity-50"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="min-w-[1.5rem] text-center text-sm font-bold text-slate-900">
                {quantity}
              </span>
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={adding || sessionLoading}
                className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white shadow-sm transition hover:bg-primary-dark disabled:opacity-50"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={adding || sessionLoading}
              className="flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm shadow-primary/30 transition hover:bg-primary-dark hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default Fooditem;
