import React from "react";
import { useNavigate } from "react-router-dom";
import useCart from "../hooks/useCart";
import { MIN_ORDER_TOTAL } from "../lib/orderRules";
import { StoreContext } from "../context/StoreContext";
import { Minus, Plus, Trash2, ShoppingBag, Tag, ArrowRight, LoaderCircle } from "lucide-react";

const Cart = () => {
  const navigate = useNavigate();
  const { cart, loading, error, removeFromCart, addToCart, removing, adding } = useCart();
  const { promoCode, setPromoCode } = React.useContext(StoreContext);
  const [promoInput, setPromoInput] = React.useState(promoCode || "");
  const [promoApplied, setPromoApplied] = React.useState(false);

  const DELIVERY_FEE = 2;
  const PROMO_DISCOUNT = 0.1; // 10% off

  const subtotal = cart.reduce((total, item) => total + item.total, 0);
  const discount = promoApplied ? Math.round(subtotal * PROMO_DISCOUNT) : 0;
  const delivery = subtotal === 0 ? 0 : DELIVERY_FEE;
  const total = subtotal - discount + delivery;

  // The backend checks the total before any discount
  const missingAmount = Math.max(0, MIN_ORDER_TOTAL - (subtotal + delivery));

  const handleApplyPromo = () => {
    if (promoInput.trim()) {
      setPromoCode(promoInput.trim());
      setPromoApplied(true);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <LoaderCircle className="h-8 w-8 animate-spin text-brand-text" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-ink-muted">Failed to load cart. Please refresh.</p>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4 animate-fadeIn">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-surface-strong">
          <ShoppingBag className="h-9 w-9 text-ink-muted" />
        </div>
        <h2 className="text-xl font-bold text-ink">Your cart is empty</h2>
        <p className="text-sm text-ink-muted">Add some delicious dishes to get started.</p>
        <button
          onClick={() => navigate("/")}
          className="rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-on-brand transition hover:bg-brand-hover"
        >
          Browse menu
        </button>
      </div>
    );
  }

  return (
    <div className="my-10 animate-fadeIn">
      <h1 className="text-2xl font-bold text-ink mb-6">Your Cart</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Cart items */}
        <div className="flex-1 min-w-0">
          {/* Table header — hidden on mobile */}
          <div className="hidden sm:grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-ink-muted border-b border-line">
            <span>Item</span>
            <span className="text-right">Price</span>
            <span className="text-center">Qty</span>
            <span className="text-right">Total</span>
            <span />
          </div>

          <div className="divide-y divide-line">
            {cart.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 py-4 px-1 sm:gap-4 sm:px-4 rounded-xl hover:bg-surface-soft transition-colors"
              >
                {/* Image */}
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-line">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                {/* Name + description */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">{item.name}</p>
                  <p className="text-xs text-ink-muted mt-0.5 truncate">{item.category}</p>
                  {/* Price shown on mobile */}
                  <p className="text-xs font-medium text-ink-soft mt-1 sm:hidden">₹{item.price} each</p>
                </div>

                {/* Price — desktop */}
                <span className="hidden sm:block w-16 text-right text-sm font-medium text-ink-soft">
                  ₹{item.price}
                </span>

                {/* Qty controls */}
                <div className="flex items-center gap-1 rounded-full border border-line bg-surface p-1 shadow-sm">
                  <button
                    type="button"
                    onClick={() => removeFromCart({ foodItemId: item.foodItemId })}
                    disabled={removing || adding}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-ink-soft hover:bg-surface-strong transition disabled:opacity-50"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[1.5rem] text-center text-sm font-bold text-ink">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => addToCart({ foodItemId: item.foodItemId })}
                    disabled={removing || adding}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-ink-soft hover:bg-surface-strong transition disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                {/* Line total — desktop */}
                <span className="hidden sm:block w-16 text-right text-sm font-bold text-ink">
                  ₹{item.total}
                </span>

                {/* Remove */}
                <button
                  type="button"
                  onClick={() => removeFromCart({ foodItemId: item.foodItemId })}
                  disabled={removing}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-danger-soft hover:text-danger transition disabled:opacity-50"
                  title="Remove item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Order summary sidebar */}
        <div className="w-full lg:w-[340px] shrink-0">
          <div className="rounded-2xl border border-line bg-surface-soft p-6 space-y-5 sticky top-24">
            <h2 className="text-base font-bold text-ink">Order Summary</h2>

            {/* Promo code */}
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-ink-muted">
                <Tag className="h-3.5 w-3.5" /> Promo Code
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter code"
                  value={promoInput}
                  onChange={(e) => { setPromoInput(e.target.value); setPromoApplied(false); }}
                  className="flex-1 min-w-0 rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-tomato transition placeholder:text-ink-muted"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="rounded-xl bg-contrast px-4 py-2 text-xs font-bold text-on-contrast transition hover:bg-contrast/90"
                >
                  Apply
                </button>
              </div>
              {promoApplied && (
                <p className="text-xs font-medium text-success">✓ 10% discount applied!</p>
              )}
            </div>

            <hr className="border-line" />

            {/* Totals */}
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-ink-soft">
                <span>Subtotal ({cart.length} items)</span>
                <span className="font-medium text-ink">₹{subtotal}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-success">
                  <span>Promo discount</span>
                  <span className="font-medium">- ₹{discount}</span>
                </div>
              )}
              <div className="flex justify-between text-ink-soft">
                <span>Delivery fee</span>
                <span className="font-medium text-ink">
                  {delivery === 0 ? "Free" : `₹${delivery}`}
                </span>
              </div>
              <hr className="border-line" />
              <div className="flex justify-between text-base font-bold text-ink">
                <span>Total</span>
                <span>₹{total}</span>
              </div>
            </div>

            {missingAmount > 0 && (
              <p
                role="status"
                className="rounded-xl border border-warning-line bg-warning-soft px-3 py-2.5 text-sm font-medium text-warning"
              >
                Add ₹{missingAmount} more to reach the ₹{MIN_ORDER_TOTAL} minimum order.
              </p>
            )}

            <button
              type="button"
              onClick={() => navigate("/order")}
              disabled={removing || adding || cart.length === 0 || missingAmount > 0}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-brand py-3.5 text-sm font-bold text-on-brand shadow-md shadow-shade/30 transition hover:bg-brand-hover hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-y-0"
            >
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </button>

            <button
              onClick={() => navigate("/")}
              className="flex w-full items-center justify-center text-sm text-ink-muted hover:text-ink-soft transition"
            >
              ← Continue shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
