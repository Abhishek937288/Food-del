import React, { useContext, useEffect, useState } from "react";
import { StoreContext } from "../context/StoreContext";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const PlaceOrder = () => {
  const { getTotalCartAmount, token, food_list, cartItem, url } = useContext(StoreContext);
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
    event.preventDefault();
    const orderItems: any[] = [];
    food_list.map((item: any) => {
      if (cartItem[item._id] > 0) {
        const itemInfo = { ...item };
        itemInfo["quantity"] = cartItem[item._id];
        orderItems.push(itemInfo);
      }
    });
    const orderData = {
      address: data,
      items: orderItems,
      amount: getTotalCartAmount() + 2,
    };
    const response = await axios.post(url + "/api/order/place", orderData, { headers: { token } });
    if (response.data.success) {
      const { session_url } = response.data;
      window.location.replace(session_url);
    } else {
      alert("Error");
    }
  };

  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate('/cart');
    } else if (getTotalCartAmount() === 0) {
      navigate('/cart');
    }
  }, [token, getTotalCartAmount, navigate]);

  return (
    <form onSubmit={placeOrder} className='flex flex-col md:flex-row items-start justify-between gap-[50px] mt-[50px] md:mt-[100px] mb-[50px] animate-fadeIn'>
      <div className="w-full max-w-[max(30%,500px)]">
        <p className="text-[24px] sm:text-[30px] font-semibold mb-[30px] sm:mb-[50px]">Delivery Information</p>
        <div className="flex flex-col sm:flex-row gap-[10px]">
          <input name='firstName' onChange={onChangeHandler} value={data.firstName} className="mb-[15px] w-full p-[10px] border border-[#c5c5c5] rounded-[4px] outline-primary" type="text" placeholder='First Name' required />
          <input name='lastName' onChange={onChangeHandler} value={data.lastName} className="mb-[15px] w-full p-[10px] border border-[#c5c5c5] rounded-[4px] outline-primary" type="text" placeholder='Last Name' required />
        </div>
        <input name='email' onChange={onChangeHandler} value={data.email} className="mb-[15px] w-full p-[10px] border border-[#c5c5c5] rounded-[4px] outline-primary" type="email" placeholder='Email address' required />
        <input name='street' onChange={onChangeHandler} value={data.street} className="mb-[15px] w-full p-[10px] border border-[#c5c5c5] rounded-[4px] outline-primary" type="text" placeholder='Street' required />
        <div className="flex flex-col sm:flex-row gap-[10px]">
          <input name='city' onChange={onChangeHandler} value={data.city} className="mb-[15px] w-full p-[10px] border border-[#c5c5c5] rounded-[4px] outline-primary" type="text" placeholder='City' required />
          <input name='state' onChange={onChangeHandler} value={data.state} className="mb-[15px] w-full p-[10px] border border-[#c5c5c5] rounded-[4px] outline-primary" type="text" placeholder='State' required />
        </div>
        <div className="flex flex-col sm:flex-row gap-[10px]">
          <input name='zipcode' onChange={onChangeHandler} value={data.zipcode} className="mb-[15px] w-full p-[10px] border border-[#c5c5c5] rounded-[4px] outline-primary" type="text" placeholder='Zip code' required />
          <input name='country' onChange={onChangeHandler} value={data.country} className="mb-[15px] w-full p-[10px] border border-[#c5c5c5] rounded-[4px] outline-primary" type="text" placeholder='Country' required />
        </div>
        <input name='phone' onChange={onChangeHandler} value={data.phone} className="mb-[15px] w-full p-[10px] border border-[#c5c5c5] rounded-[4px] outline-primary" type="text" placeholder='Phone' required />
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
          <button type='submit' className="border-none text-white bg-primary w-full mt-[30px] py-[12px] rounded-[4px] cursor-pointer text-[14px]">PROCEED TO PAYMENT</button>
        </div>
      </div>
    </form>
  )
}

export default PlaceOrder;
