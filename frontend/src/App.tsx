import React, { useState } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import PlaceOrder from "./pages/PlaceOrder";
import Cart from "./pages/Cart";
import LoginPopup from "./components/LoginPopup";
import Login from "./pages/Login";
import Verify from "./pages/Verify";
import MyOrders from "./pages/MyOrders";
import { Toaster } from "react-hot-toast";

const App = () => {
  const [showlogin, setShowlogin] = useState(false);
  return (
    <>
      <Toaster position="top-center" />
      {showlogin ? <LoginPopup setShowlogin={setShowlogin} /> : <></>}
      <div className="w-[80%] mx-auto min-h-screen">
        <Navbar setShowlogin={setShowlogin} />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/order" element={<PlaceOrder />} />
          <Route path="/verify" element={<Verify />} />
          <Route path="/myorders" element={<MyOrders />} />
          <Route path="/login" element={<Login />} />
        </Routes>
      </div>
      <Footer />
    </>
  );
};

export default App;
