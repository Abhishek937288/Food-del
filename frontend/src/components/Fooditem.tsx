import React from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingCart, Minus, Plus, Pencil, Trash2 } from "lucide-react";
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

  return (
    <article className="group overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">
      <div className="relative overflow-hidden rounded-t-[30px]">
        <img
          src={image}
          alt={name}
          className="h-[260px] w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-slate-950/50 to-transparent" />
        <div className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-2 text-sm font-semibold text-slate-950 shadow-sm">
          ${price}
        </div>

        {isAdmin && (
          <div className="absolute left-4 top-4 flex gap-2">
            <button 
                onClick={(e) => { 
                  e.stopPropagation();
                  if (adminMutationLoading) return;
                  onEdit?.(item); 
                }}
                disabled={adminMutationLoading}
                className="p-2 bg-white/90 hover:bg-white text-blue-600 rounded-full shadow-md transition-all hover:scale-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Pencil size={16} />
            </button>
            <button 
                onClick={(e) => { 
                  e.stopPropagation();
                  if (adminMutationLoading) return;
                  onDelete?.(itemId); 
                }}
                disabled={adminMutationLoading}
                className="p-2 bg-white/90 hover:bg-white text-red-600 rounded-full shadow-md transition-all hover:scale-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 size={16} />
            </button>
          </div>
        )}
      </div>

      <div className="space-y-4 p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-xl font-semibold text-slate-950">{name}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600 min-h-[3rem]">
              {description}
            </p>
          </div>
          <div className="rounded-full bg-slate-50 px-4 py-3 text-slate-700 shadow-sm">
            <ShoppingCart className="h-5 w-5" />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          {quantity > 0 ? (
            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-100 px-2 py-2">
              <button
                type="button"
                onClick={() => removeFromCart({ foodItemId: itemId })}
                disabled={removing || sessionLoading}
                className="rounded-full bg-white p-2 text-slate-700 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[2rem] text-center text-sm font-semibold">
                {quantity}
              </span>
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={adding || sessionLoading}
                className="rounded-full bg-white p-2 text-slate-700 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={adding || sessionLoading}
              className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Add to cart
            </button>
          )}

          <span className="text-sm font-semibold text-slate-500">${price}</span>
        </div>
      </div>
    </article>
  );
};

export default Fooditem;
