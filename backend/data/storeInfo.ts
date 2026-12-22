import { MIN_ORDER_TOTAL } from "../lib/orderRules";

// What the chatbot may tell customers about the business (getStoreInfo tool).
// Keep this in sync with the website footer. Only add facts that are true.
export const storeInfo = {
  name: "Tomato",
  about:
    "Tomato is a food delivery website that brings dishes from local kitchens to the customer's door.",
  contact: {
    address: "42, Food Street, Bengaluru, Karnataka 560001, India",
    phone: "+91 98765 43210",
    email: "support@tomato.com",
  },
  deliveryFee: "₹2 per order",
  minimumOrder: `₹${MIN_ORDER_TOTAL} including delivery`,
  currency: "Indian rupees (INR)",
  payment: "Card payment online through Stripe Checkout. Cash on delivery is not available.",
  promoCodes: "Promo codes can be entered on the Cart page or during payment.",
  howToOrder: [
    "Log in and add dishes to the cart",
    "Open the Cart page and go to checkout",
    "Enter the delivery address and pay by card",
    "See the order on the My Orders page",
  ],
  cancellation:
    "An order can be cancelled on the My Orders page while its payment is pending. For a paid order, contact support.",
};
