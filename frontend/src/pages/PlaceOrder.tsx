import React, { useContext, useEffect, useState } from "react";
import { StoreContext } from "../context/StoreContext";
import useCart from "../hooks/useCart";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useSession, getAuthToken } from "../lib/authClient";
import { LoaderCircle, MapPin, ArrowRight } from "lucide-react";

const PlaceOrder = () => {
  const { url, promoCode } = useContext(StoreContext);
  const { cart, loading: cartLoading } = useCart();
  const { data: session, isPending: sessionLoading } = useSession();

  const cartTotal = cart.reduce(
    (sum: number, item: any) => sum + item.price * item.quantity,
    0,
  );
  const deliveryFee = cartTotal === 0 ? 0 : 2;
  const total = cartTotal + deliveryFee;

  const [submitting, setSubmitting] = useState(false);
  const [data, setData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zipcode: "",
    country: "",
    phone: "",
  });

  const navigate = useNavigate();

  const onChangeHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const placeOrder = async (event: React.FormEvent | null) => {
    event?.preventDefault();
    if (submitting || sessionLoading) return;

    if (!session) {
      toast.error("Please login to continue");
      navigate("/login");
      return;
    }

    const requiredFields = [
      "firstName", "lastName", "email", "street",
      "city", "state", "zipcode", "country", "phone",
    ];
    const missing = requiredFields.filter(
      (f) => !data[f as keyof typeof data]?.trim(),
    );
    if (missing.length > 0) {
      toast.error(`Please fill in: ${missing.join(", ")}`);
      return;
    }

    setSubmitting(true);

    const orderItems = cart.map((item: any) => ({
      id: item.foodItemId,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
    }));

    try {
      const token = getAuthToken();
      const response = await axios.post(
        url + "/api/order/place",
        { address: data, items: orderItems, amount: total, promoCode },
        { headers: token ? { Authorization: `Bearer ${token}` } : {} },
      );

      if (response.data.success) {
        if (!response.data.session_url) {
          toast.error("Payment session not created.");
          setSubmitting(false);
          return;
        }
        window.location.assign(response.data.session_url);
      } else {
        toast.error(response.data.message || "Failed to start payment");
        setSubmitting(false);
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || error?.message || "Failed to start payment",
      );
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (submitting) return;
    if (!sessionLoading && !session) { navigate("/login"); return; }
    if (!cartLoading && cartTotal === 0) navigate("/cart");
  }, [session, sessionLoading, cartLoading, cartTotal, navigate, submitting]);

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20 placeholder:text-slate-400";

  return (
    <div className="my-8 animate-fadeIn">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary mb-1">
          Checkout
        </p>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Delivery Information
        </h1>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* ── Delivery form ── */}
        <form
          onSubmit={placeOrder}
          className="flex-1 min-w-0 w-full space-y-4"
          id="place-order-form"
        >
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="h-4 w-4 text-primary shrink-0" />
            <p className="text-sm font-semibold text-slate-700">Delivery address</p>
          </div>

          {/* Name row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                First Name
              </label>
              <input
                name="firstName"
                type="text"
                placeholder="John"
                value={data.firstName}
                onChange={onChangeHandler}
                required
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                Last Name
              </label>
              <input
                name="lastName"
                type="text"
                placeholder="Doe"
                value={data.lastName}
                onChange={onChangeHandler}
                required
                className={inputClass}
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              Email
            </label>
            <input
              name="email"
              type="email"
              placeholder="you@example.com"
              value={data.email}
              onChange={onChangeHandler}
              required
              className={inputClass}
            />
          </div>

          {/* Street */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              Street
            </label>
            <input
              name="street"
              type="text"
              placeholder="123 Main Street"
              value={data.street}
              onChange={onChangeHandler}
              required
              className={inputClass}
            />
          </div>

          {/* City + State */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                City
              </label>
              <input
                name="city"
                type="text"
                placeholder="Mumbai"
                value={data.city}
                onChange={onChangeHandler}
                required
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                State
              </label>
              <input
                name="state"
                type="text"
                placeholder="Maharashtra"
                value={data.state}
                onChange={onChangeHandler}
                required
                className={inputClass}
              />
            </div>
          </div>

          {/* Zip + Country */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                Zip Code
              </label>
              <input
                name="zipcode"
                type="text"
                placeholder="400001"
                value={data.zipcode}
                onChange={onChangeHandler}
                required
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                Country
              </label>
              <input
                name="country"
                type="text"
                placeholder="India"
                value={data.country}
                onChange={onChangeHandler}
                required
                className={inputClass}
              />
            </div>
          </div>

          {/* Phone */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              Phone
            </label>
            <input
              name="phone"
              type="tel"
              placeholder="+91 98765 43210"
              value={data.phone}
              onChange={onChangeHandler}
              required
              className={inputClass}
            />
          </div>
        </form>

        {/* ── Order summary ── */}
        <div className="w-full lg:w-[360px] shrink-0">
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-6 space-y-5 sticky top-24">
            <h2 className="text-base font-bold text-slate-900">Order Summary</h2>

            {/* Items list */}
            <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
              {cart.map((item: any) => (
                <div key={item.id} className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[10px] font-bold text-slate-600">
                      {item.quantity}
                    </span>
                    <span className="text-slate-700 truncate">{item.name}</span>
                  </div>
                  <span className="text-slate-600 font-medium shrink-0">₹{item.total}</span>
                </div>
              ))}
            </div>

            <hr className="border-slate-200" />

            {/* Totals */}
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span className="font-medium text-slate-800">₹{cartTotal}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Delivery fee</span>
                <span className="font-medium text-slate-800">
                  {deliveryFee === 0 ? "Free" : `₹${deliveryFee}`}
                </span>
              </div>
              <hr className="border-slate-200" />
              <div className="flex justify-between text-base font-bold text-slate-900">
                <span>Total</span>
                <span>₹{total}</span>
              </div>
            </div>

            <button
              type="submit"
              form="place-order-form"
              disabled={submitting || sessionLoading || cartLoading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3.5 text-sm font-bold text-white shadow-md shadow-primary/30 transition hover:bg-primary-dark hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-y-0"
            >
              {submitting ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Starting payment...
                </>
              ) : (
                <>
                  Proceed to Payment <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate("/cart")}
              className="flex w-full items-center justify-center text-sm text-slate-500 hover:text-slate-700 transition"
            >
              ← Back to cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlaceOrder;
