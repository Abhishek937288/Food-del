import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { StoreContext } from "../context/StoreContext";
import axios from "axios";
import { getAuthToken } from "../lib/authClient";

const Verify = () => {
  const [searchParams] = useSearchParams();
  const success = searchParams.get("success");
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
        { success, orderId },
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
  }, [url, success, orderId]);

  useEffect(() => {
    verifyPayment();
  }, [verifyPayment]);

  return (
    <div className="min-h-[60vh] grid place-items-center p-4">
      {status === "pending" ? (
        <div className="flex flex-col items-center gap-4">
          <div className="spinner w-[80px] h-[80px] border-[5px] border-[#d1d5db] border-t-primary rounded-full animate-spin"></div>
          <p className="text-center text-gray-700 text-lg">
            Verifying payment...
          </p>
        </div>
      ) : (
        <div className="w-full max-w-[520px] rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-lg">
          <h1
            className={`text-2xl font-semibold mb-4 ${status === "success" ? "text-emerald-600" : "text-red-600"}`}
          >
            {status === "success" ? "Payment Successful" : "Payment Failed"}
          </h1>
          <p className="text-sm text-gray-600 mb-6">{message}</p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() =>
                navigate(status === "success" ? "/myorders" : "/cart")
              }
              className="bg-primary text-white px-5 py-3 rounded-[8px] text-sm font-medium"
            >
              {status === "success" ? "View My Orders" : "Return to Cart"}
            </button>
            {status === "failed" && (
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="border border-gray-300 text-gray-700 px-5 py-3 rounded-[8px] text-sm font-medium"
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
