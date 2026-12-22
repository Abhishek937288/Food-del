import React, { useState } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import PlaceOrder from "./pages/PlaceOrder";
import Cart from "./pages/Cart";
import LoginPopup from "./components/LoginPopup";
import Login from "./pages/Login";
import Verify from "./pages/Verify";
import MyOrders from "./pages/MyOrders";
import { Toaster } from "react-hot-toast";
import ChatBot from "./components/ChatBot";

const App = () => {
  const [showlogin, setShowlogin] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <>
      <Toaster
        position="top-center"
        toastOptions={{ style: { background: "var(--surface)", color: "var(--ink)" } }}
      />
      <ScrollToTop />
      {showlogin ? <LoginPopup setShowlogin={setShowlogin} /> : <></>}
      <div className="w-[92%] max-w-screen-xl mx-auto min-h-screen">
        <Navbar
          setShowlogin={setShowlogin}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />
        <Routes>
          <Route
            path="/"
            element={
              <Home searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
            }
          />
          <Route path="/cart" element={<Cart />} />
          <Route path="/order" element={<PlaceOrder />} />
          <Route path="/verify" element={<Verify />} />
          <Route path="/myorders" element={<MyOrders />} />
          <Route path="/login" element={<Login />} />
        </Routes>
      </div>
      <Footer />
      <ChatBot />
    </>
  );
};

export default App;
