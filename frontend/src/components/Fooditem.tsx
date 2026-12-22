import React from "react";
import { useNavigate } from "react-router-dom";
import { Minus, Plus, Pencil, Trash2 } from "lucide-react";
import { useSession } from "../lib/authClient";
import useCart from "../hooks/useCart";
import { TomatoPhoto } from "./TomatoIcon";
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

  // The dish card looks like an order ticket: the notches and dashed line mark
  // the tear-off strip that holds the price and the button.
  const notch =
    "absolute top-0 h-6 w-6 -translate-y-1/2 rounded-full border border-line bg-page transition-colors duration-300 group-hover:border-tomato";

  return (
    <article
      data-food-id={itemId}
      className="group relative flex flex-col pt-16 transition-transform duration-300 motion-safe:hover:-translate-y-1.5"
    >
      {/* Sits outside the ticket so it can rise above the top edge */}
      <div className="absolute inset-x-0 top-7 z-10 mx-auto w-[218px]">
        <TomatoPhoto
          src={image}
          alt={name}
          className="h-44 w-full transition-transform duration-300 motion-safe:group-hover:-rotate-3"
        />
      </div>

      <div className="relative flex flex-1 flex-col overflow-hidden rounded-[28px] border border-line bg-surface shadow-md shadow-shade/10 transition-[border-color,box-shadow] duration-300 group-hover:border-tomato group-hover:shadow-xl group-hover:shadow-shade/20">
        {/* Admin controls */}
        {isAdmin && (
          <div className="absolute right-3 top-3 z-10 flex flex-col gap-1.5">
            <button
              type="button"
              aria-label={`Edit ${name}`}
              onClick={(e) => {
                e.stopPropagation();
                if (!adminMutationLoading) onEdit?.(item);
              }}
              disabled={adminMutationLoading}
              className="rounded-full bg-surface p-2 text-info shadow-sm transition hover:scale-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Pencil size={13} />
            </button>
            <button
              type="button"
              aria-label={`Delete ${name}`}
              onClick={(e) => {
                e.stopPropagation();
                if (!adminMutationLoading) onDelete?.(itemId);
              }}
              disabled={adminMutationLoading}
              className="rounded-full bg-surface p-2 text-danger shadow-sm transition hover:scale-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 size={13} />
            </button>
          </div>
        )}

        {/* Ticket */}
        <div className="flex-1 bg-tint px-5 pb-7 pt-40 text-center">
          <h3 className="text-xl font-bold leading-snug text-ink">{name}</h3>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-muted">
            {description}
          </p>
        </div>

        {/* Tear-off strip */}
        <div className="relative flex items-center justify-between gap-2 border-t-2 border-dashed border-line-strong px-5 pb-4 pt-5">
          <span className={`${notch} -left-3`} aria-hidden="true" />
          <span className={`${notch} -right-3`} aria-hidden="true" />

          <span className="text-2xl font-bold text-price">₹{price}</span>

          {quantity > 0 ? (
            <div className="flex h-12 items-center rounded-full bg-tint p-1">
              <button
                type="button"
                aria-label={`Remove one ${name}`}
                onClick={() => removeFromCart({ foodItemId: itemId })}
                disabled={removing || sessionLoading}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-brand-text shadow-sm transition hover:bg-surface-strong disabled:opacity-50"
              >
                <Minus className="h-5 w-5" />
              </button>
              <span className="min-w-9 text-center text-base font-bold text-ink">{quantity}</span>
              <button
                type="button"
                aria-label={`Add one ${name}`}
                onClick={handleAddToCart}
                disabled={adding || sessionLoading}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-on-brand shadow-sm transition hover:bg-brand-hover disabled:opacity-50"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              aria-label={`Add ${name} to cart`}
              onClick={handleAddToCart}
              disabled={adding || sessionLoading}
              className="flex h-12 items-center gap-1.5 rounded-full bg-brand pl-4 pr-5 text-base font-bold text-on-brand transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus className="h-5 w-5" />
              Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default Fooditem;
