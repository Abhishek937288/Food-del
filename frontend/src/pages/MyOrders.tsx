import React, { useContext, useEffect, useState } from "react";
import { StoreContext } from "../context/StoreContext";
import axios from "axios";
import toast from "react-hot-toast";
import { getAuthToken } from "../lib/authClient";
import {
  Package,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Clock,
  CheckCircle,
  XCircle,
  LoaderCircle,
  CreditCard,
  Trash2,
} from "lucide-react";

const statusConfig: Record<
  string,
  { label: string; color: string; icon: React.ReactNode }
> = {
  PENDING: {
    label: "Awaiting payment",
    color: "text-warning bg-warning-soft border-warning-line",
    icon: <Clock className="h-3.5 w-3.5" />,
  },
  PAID: {
    label: "Paid",
    color: "text-success bg-success-soft border-success-line",
    icon: <CheckCircle className="h-3.5 w-3.5" />,
  },
  CANCELLED: {
    label: "Cancelled",
    color: "text-danger bg-danger-soft border-danger-line",
    icon: <XCircle className="h-3.5 w-3.5" />,
  },
  DELIVERED: {
    label: "Delivered",
    color: "text-info bg-info-soft border-info-line",
    icon: <CheckCircle className="h-3.5 w-3.5" />,
  },
};

const MyOrders = () => {
  const { url } = useContext(StoreContext);
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const fetchOrders = React.useCallback(
    async (showRefreshing = false) => {
      try {
        if (showRefreshing) setRefreshing(true);
        else setLoading(true);
        setError(false);
        const response = await axios.post(
          url + "/api/order/userorders",
          {},
          { headers: getAuthToken() ? { Authorization: `Bearer ${getAuthToken()}` } : {} },
        );
        setData(response.data.data || []);
      } catch (err) {
        console.error("Error fetching orders:", err);
        setError(true);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [url],
  );

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleRetryPayment = async (orderId: string) => {
    try {
      setRetryingId(orderId);
      const response = await axios.post(
        url + "/api/order/retry",
        { orderId },
        { headers: getAuthToken() ? { Authorization: `Bearer ${getAuthToken()}` } : {} },
      );
      if (response.data.success && response.data.session_url) {
        window.location.href = response.data.session_url;
      } else {
        toast.error(response.data.message || "Failed to start payment");
      }
    } catch (err: any) {
      const errorMsg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to retry payment. Please try again.";
      toast.error(errorMsg);
    } finally {
      setRetryingId(null);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    try {
      setCancellingId(orderId);
      setConfirmCancelId(null);
      const response = await axios.post(
        url + "/api/order/cancel",
        { orderId },
        { headers: getAuthToken() ? { Authorization: `Bearer ${getAuthToken()}` } : {} },
      );
      if (response.data.success) {
        setData((prev) => prev.filter((o) => o.id !== orderId));
        toast.success("Order cancelled successfully.");
      } else {
        toast.error(response.data.message || "Failed to cancel order");
      }
    } catch (err: any) {
      const errorMsg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to cancel order. Please try again.";
      toast.error(errorMsg);
    } finally {
      setCancellingId(null);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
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
      <div className="flex min-h-[300px] flex-col items-center justify-center gap-4">
        <p className="text-ink-muted text-sm">Failed to load orders.</p>
        <button
          onClick={() => fetchOrders()}
          className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-on-brand hover:bg-brand-hover transition"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="my-10 animate-fadeIn">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-text mb-1">
            Account
          </p>
          <h1 className="text-2xl font-bold text-ink">My Orders</h1>
        </div>
        <button
          onClick={() => fetchOrders(true)}
          disabled={refreshing}
          className="flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-medium text-ink-soft hover:border-line-strong hover:bg-surface-soft transition disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {data.length === 0 ? (
        <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-line bg-surface-soft">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-strong">
            <Package className="h-7 w-7 text-ink-muted" />
          </div>
          <p className="text-base font-semibold text-ink-soft">No orders yet</p>
          <p className="text-sm text-ink-muted">
            Your order history will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {data.map((order: any) => {
            const statusKey = (order.status || "PENDING").toUpperCase();
            const status = statusConfig[statusKey] || statusConfig["PENDING"];
            const isPending = statusKey === "PENDING";
            const isExpanded = expandedId === order.id;
            const isRetrying = retryingId === order.id;

            const itemsSummary = order.items
              .slice(0, 2)
              .map((i: any) => `${i.name} ×${i.quantity}`)
              .join(", ");
            const moreCount = order.items.length - 2;

            return (
              <div
                key={order.id}
                className={`rounded-2xl border bg-surface shadow-sm overflow-hidden transition-shadow hover:shadow-md ${
                  isPending ? "border-warning-line" : "border-line"
                }`}
              >
                {/* Pending banner */}
                {isPending && (
                  <div className="border-b border-warning-line bg-warning-soft px-5 py-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2 text-warning text-xs font-medium">
                        <Clock className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        Payment not completed — your order is reserved but not confirmed.
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          onClick={() => handleRetryPayment(order.id)}
                          disabled={isRetrying || cancellingId === order.id}
                          className="flex items-center gap-1.5 rounded-full bg-warning-fill px-3.5 py-1.5 text-xs font-bold text-on-warning-fill hover:bg-warning-fill/85 transition disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {isRetrying ? (
                            <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CreditCard className="h-3.5 w-3.5" />
                          )}
                          {isRetrying ? "Redirecting..." : "Complete Payment"}
                        </button>
                        <button
                          onClick={() => setConfirmCancelId(order.id)}
                          disabled={isRetrying || cancellingId === order.id}
                          className="flex items-center gap-1.5 rounded-full border border-danger-line bg-surface px-3.5 py-1.5 text-xs font-semibold text-danger hover:bg-danger-soft transition disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>

                    {/* Confirm cancel */}
                    {confirmCancelId === order.id && (
                      <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-danger-line bg-danger-soft px-4 py-3">
                        <p className="text-xs font-medium text-danger">
                          Cancel this order? This cannot be undone.
                        </p>
                        <div className="flex gap-2 shrink-0">
                          <button
                            onClick={() => setConfirmCancelId(null)}
                            className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-soft hover:bg-surface-soft transition"
                          >
                            Keep
                          </button>
                          <button
                            onClick={() => handleCancelOrder(order.id)}
                            disabled={cancellingId === order.id}
                            className="flex items-center gap-1.5 rounded-full bg-danger-fill px-3 py-1.5 text-xs font-bold text-on-danger-fill hover:bg-danger-fill/90 transition disabled:opacity-60"
                          >
                            {cancellingId === order.id ? (
                              <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                            ) : null}
                            Yes, Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Order row */}
                <div className="flex items-center gap-4 px-5 py-4">
                  {/* Icon */}
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      isPending ? "bg-warning-soft" : "bg-tint"
                    }`}
                  >
                    <Package
                      className={`h-5 w-5 ${isPending ? "text-warning" : "text-brand-text"}`}
                    />
                  </div>

                  {/* Summary */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-ink truncate">
                      {itemsSummary}
                      {moreCount > 0 && (
                        <span className="text-ink-muted"> +{moreCount} more</span>
                      )}
                    </p>
                    <div className="flex items-center gap-3 mt-1">
                      <p className="text-xs text-ink-muted">
                        {order.items.length}{" "}
                        {order.items.length === 1 ? "item" : "items"}
                      </p>
                      <span className="text-line-strong">·</span>
                      <p className="text-xs text-ink-muted">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )
                          : ""}
                      </p>
                    </div>
                  </div>

                  {/* Amount */}
                  <p className="text-sm font-bold text-ink shrink-0">
                    ₹{order.total ?? order.amount}
                  </p>

                  {/* Status badge — desktop */}
                  <div
                    className={`hidden sm:flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold shrink-0 ${status.color}`}
                  >
                    {status.icon}
                    {status.label}
                  </div>

                  {/* Expand toggle */}
                  <button
                    onClick={() => toggleExpand(order.id)}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-surface-strong transition"
                  >
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {/* Mobile status */}
                <div
                  className={`sm:hidden flex items-center gap-1.5 px-5 pb-3 text-xs font-semibold ${status.color.split(" ")[0]}`}
                >
                  {status.icon}
                  {status.label}
                </div>

                {/* Expanded item list */}
                {isExpanded && (
                  <div className="border-t border-line bg-surface-soft px-5 py-4 space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted mb-2">
                      Order details
                    </p>
                    {order.items.map((item: any, i: number) => (
                      <div
                        key={i}
                        className="flex items-center justify-between gap-4 text-sm"
                      >
                        <div className="flex items-center gap-2">
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-surface-strong text-[10px] font-bold text-ink-soft">
                            {item.quantity}
                          </span>
                          <span className="text-ink-soft">{item.name}</span>
                        </div>
                        <span className="text-ink-muted font-medium">
                          ₹{item.lineTotal ?? item.unitPrice * item.quantity}
                        </span>
                      </div>
                    ))}
                    <hr className="border-line" />
                    <div className="flex justify-between text-sm">
                      <span className="text-ink-muted">Delivery fee</span>
                      <span className="text-ink-soft">
                        ₹{order.deliveryFee ?? 2}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-ink">
                      <span>Total</span>
                      <span>₹{order.total ?? order.amount}</span>
                    </div>

                    {/* Complete payment / cancel CTAs inside expanded view */}
                    {isPending && (
                      <div className="mt-2 flex gap-2">
                        <button
                          onClick={() => handleRetryPayment(order.id)}
                          disabled={isRetrying || cancellingId === order.id}
                          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-warning-fill py-2.5 text-sm font-bold text-on-warning-fill hover:bg-warning-fill/85 transition disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {isRetrying ? (
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                          ) : (
                            <CreditCard className="h-4 w-4" />
                          )}
                          {isRetrying ? "Redirecting..." : "Complete Payment"}
                        </button>
                        <button
                          onClick={() => setConfirmCancelId(order.id)}
                          disabled={isRetrying || cancellingId === order.id}
                          className="flex items-center justify-center gap-2 rounded-xl border border-danger-line px-4 py-2.5 text-sm font-semibold text-danger hover:bg-danger-soft transition disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="h-4 w-4" />
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
