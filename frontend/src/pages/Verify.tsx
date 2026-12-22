import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { StoreContext } from "../context/StoreContext";
import axios from "axios";
import { getAuthToken } from "../lib/authClient";

const Verify = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("orderId");
  const { url } = useContext(StoreContext);
  const navigate = useNavigate();

  const [status, setStatus] = useState<"pending" | "success" | "failed">(
    "pending",
  );
  const [message, setMessage] = useState<string>("Verifying your payment...");

  const verifyPayment = React.useCallback(async () => {
    if (!orderId) {
      setStatus("failed");
      setMessage("Payment verification failed: missing order ID.");
      return;
    }

    try {
      const token = getAuthToken();
      const response = await axios.post(
        url + "/api/order/verify",
        { orderId },
        { headers: token ? { Authorization: `Bearer ${token}` } : {} },
      );

      if (response.data.success) {
        setStatus("success");
        setMessage("Payment confirmed! Your order has been placed.");
      } else {
        setStatus("failed");
        setMessage(
          response.data.message ||
            "Payment was not completed. Please try again.",
        );
      }
    } catch (error: any) {
      console.error("Verify payment error:", error);
      setStatus("failed");
      setMessage(
        error?.response?.data?.message ||
          error?.message ||
          "An unexpected error occurred while verifying payment.",
      );
    }
  }, [url, orderId]);

  useEffect(() => {
    verifyPayment();
  }, [verifyPayment]);

  return (
    <div className="min-h-[60vh] grid place-items-center p-4">
      {status === "pending" ? (
        <div className="flex flex-col items-center gap-4">
          <div className="spinner w-[80px] h-[80px] border-[5px] border-line-strong border-t-tomato rounded-full animate-spin"></div>
          <p className="text-center text-ink-soft text-lg">
            Verifying payment...
          </p>
        </div>
      ) : (
        <div className="w-full max-w-[520px] rounded-2xl border border-line bg-surface p-6 sm:p-8 shadow-lg">
          <h1
            className={`text-2xl font-semibold mb-4 ${status === "success" ? "text-success" : "text-danger"}`}
          >
            {status === "success" ? "Payment Successful" : "Payment Failed"}
          </h1>
          <p className="text-sm text-ink-soft mb-6">{message}</p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() =>
                navigate(status === "success" ? "/myorders" : "/cart")
              }
              className="bg-brand text-on-brand px-5 py-3 rounded-[8px] text-sm font-medium"
            >
              {status === "success" ? "View My Orders" : "Return to Cart"}
            </button>
            {status === "failed" && (
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="border border-line-strong text-ink-soft px-5 py-3 rounded-[8px] text-sm font-medium"
              >
                Retry Verification
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Verify;
