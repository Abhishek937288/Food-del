import React, { useContext, useEffect, useState } from "react";
import { StoreContext } from "../context/StoreContext";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useSession } from "../lib/authClient";

const PlaceOrder = () => {
  const { getTotalCartAmount, food_list, cartItem, url, promoCode, token } = useContext(StoreContext);
  const { data: session, isPending: sessionLoading } = useSession();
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
    phone: ""
  });

  const onChangeHandler = (event: any) => {
    const name = event.target.name;
    const value = event.target.value;
    setData(data => ({ ...data, [name]: value }));
  };

  const placeOrder = async (event: any) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    alert("FORM SUBMITTED - CHECK CONSOLE");
    console.log("=== PLACE ORDER CLICKED ===");
    console.log("submitting:", submitting, "sessionLoading:", sessionLoading);
    console.log("session:", session);
    
    if (submitting || sessionLoading) {
      alert("Already submitting or loading");
      console.log("Already submitting or loading, returning");
      return;
    }
    
    if (!session) {
      alert("No session, redirecting to login");
      console.log("No session, redirecting to login");
      toast.error("Please login to continue");
      navigate("/login");
      return;
    }

    setSubmitting(true);

    const orderItems: any[] = [];
    food_list.map((item: any) => {
      if (cartItem[item._id] > 0) {
        const itemInfo = { 
          id: item._id,
          name: item.name,
          price: item.price,
          quantity: cartItem[item._id]
        };
        orderItems.push(itemInfo);
      }
    });
    
    const orderData = {
      address: data,
      items: orderItems,
      amount: getTotalCartAmount() + 2,
      promoCode,
    };
    
    console.log("Order data:", orderData);
    console.log("Backend URL:", url);
    console.log("Submitting to:", url + "/api/order/place");

    try {
      console.log("Sending axios request...");
      
      const response = await axios.post(
        url + "/api/order/place",
        orderData,
        { withCredentials: true }
      );
      
      console.log("=== RESPONSE RECEIVED ===");
      console.log("Status:", response.status);
      console.log("Data:", response.data);
      alert("Response received: " + JSON.stringify(response.data));
      
      if (response.data.success) {
        const { session_url } = response.data;
        console.log("Session URL:", session_url);
        alert("Session URL: " + session_url);
        
        if (!session_url) {
          console.error("No session_url in response");
          alert("No session_url in response");
          toast.error("Payment session not created (missing session_url).");
          setSubmitting(false);
          return;
        }
        
        console.log("Redirecting to:", session_url);
        alert("Redirecting to Stripe...");
        window.location.href = session_url;
      } else {
        console.error("API returned success: false");
        alert("API error: " + response.data.message);
        toast.error(response.data.message || "Failed to start payment");
        setSubmitting(false);
      }
    } catch (error: any) {
      console.error("=== ERROR ===");
      console.error("Full error:", error);
      console.error("Status:", error?.response?.status);
      console.error("Data:", error?.response?.data);
      console.error("Message:", error?.message);
      
      alert("ERROR: " + JSON.stringify({
        status: error?.response?.status,
        message: error?.response?.data?.message || error?.message,
        data: error?.response?.data
      }));
      
      const errorMsg = error?.response?.data?.message || error?.message || "Failed to start payment";
      toast.error(errorMsg);
      setSubmitting(false);
    }
  };

  const navigate = useNavigate();

  useEffect(() => {
    if (submitting) return;
    if (!sessionLoading && !session) {
      navigate("/login");
      return;
    }
    if (getTotalCartAmount() === 0) {
      navigate("/cart");
    }
  }, [session, sessionLoading, getTotalCartAmount, navigate, submitting]);

  return (
    <form onSubmit={placeOrder} className='flex flex-col md:flex-row items-start justify-between gap-[50px] mt-[50px] md:mt-[100px] mb-[50px] animate-fadeIn'>
      <div className="w-full max-w-[max(30%,500px)]">
        <p className="text-[24px] sm:text-[30px] font-semibold mb-[30px] sm:mb-[50px]">Delivery Information</p>
        <div className="flex flex-col sm:flex-row gap-[10px]">
          <input name='firstName' onChange={onChangeHandler} value={data.firstName} className="mb-[15px] w-full p-[10px] border border-[#c5c5c5] rounded-[4px] outline-primary" type="text" placeholder='First Name' />
          <input name='lastName' onChange={onChangeHandler} value={data.lastName} className="mb-[15px] w-full p-[10px] border border-[#c5c5c5] rounded-[4px] outline-primary" type="text" placeholder='Last Name' />
        </div>
        <input name='email' onChange={onChangeHandler} value={data.email} className="mb-[15px] w-full p-[10px] border border-[#c5c5c5] rounded-[4px] outline-primary" type="email" placeholder='Email address' />
        <input name='street' onChange={onChangeHandler} value={data.street} className="mb-[15px] w-full p-[10px] border border-[#c5c5c5] rounded-[4px] outline-primary" type="text" placeholder='Street' />
        <div className="flex flex-col sm:flex-row gap-[10px]">
          <input name='city' onChange={onChangeHandler} value={data.city} className="mb-[15px] w-full p-[10px] border border-[#c5c5c5] rounded-[4px] outline-primary" type="text" placeholder='City' />
          <input name='state' onChange={onChangeHandler} value={data.state} className="mb-[15px] w-full p-[10px] border border-[#c5c5c5] rounded-[4px] outline-primary" type="text" placeholder='State' />
        </div>
        <div className="flex flex-col sm:flex-row gap-[10px]">
          <input name='zipcode' onChange={onChangeHandler} value={data.zipcode} className="mb-[15px] w-full p-[10px] border border-[#c5c5c5] rounded-[4px] outline-primary" type="text" placeholder='Zip code' />
          <input name='country' onChange={onChangeHandler} value={data.country} className="mb-[15px] w-full p-[10px] border border-[#c5c5c5] rounded-[4px] outline-primary" type="text" placeholder='Country' />
        </div>
        <input name='phone' onChange={onChangeHandler} value={data.phone} className="mb-[15px] w-full p-[10px] border border-[#c5c5c5] rounded-[4px] outline-primary" type="text" placeholder='Phone' />
      </div>
      <div className="w-full max-w-[max(40%,500px)] mt-[30px] md:mt-[75px]">
        <div className="flex flex-col gap-[20px]">
          <h2 className="text-[24px] font-bold">Cart Total</h2>
          <div>
            <div className="flex justify-between text-[#555] mb-[10px]">
              <p>Subtotal</p>
              <p>${getTotalCartAmount()}</p>
            </div>
            <hr className="h-[1px] bg-[#e2e2e2] border-none" />
            <div className="flex justify-between text-[#555] my-[10px]">
              <p>Delivery fees</p>
              <p>${getTotalCartAmount() === 0 ? 0 : 2}</p>
            </div>
            <hr className="h-[1px] bg-[#e2e2e2] border-none" />
            <div className="flex justify-between text-[#111] font-bold my-[10px]">
              <b>Total</b>
              <b>${getTotalCartAmount() === 0 ? 0 : getTotalCartAmount() + 2}</b>
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting || sessionLoading}
            className="border-none text-white bg-primary w-full mt-[30px] py-[12px] rounded-[4px] cursor-pointer text-[14px] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "STARTING PAYMENT..." : "PROCEED TO PAYMENT"}
          </button>
          
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              alert("DIRECT BUTTON CLICK");
              placeOrder(null);
            }}
            disabled={submitting || sessionLoading}
            className="border-none text-white bg-blue-500 w-full mt-[10px] py-[12px] rounded-[4px] cursor-pointer text-[14px] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "STARTING..." : "DIRECT PAY (DEBUG)"}
          </button>
        </div>
      </div>
    </form>
  )
}

export default PlaceOrder;
