import React, { useState, useContext } from "react";
import { assets } from "../assets/assets";
import { Link, useNavigate } from "react-router-dom";
import { StoreContext } from "../context/StoreContext";
import { useSession, signOut } from "../lib/authClient";

const Navbar = ({
  setShowlogin,
}: {
  setShowlogin: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  const { getTotalCartAmount } = useContext(StoreContext);
  const { data: session } = useSession();
  const [menu, setMenu] = useState("home");
  const navigate = useNavigate();

  const logout = async () => {
    await signOut();
    navigate("/");
  };

  const activeClass = "pb-1 border-b-2 border-[#49557e] cursor-pointer";
  const defaultClass = "cursor-pointer hover:text-gray-900 transition-colors";

  return (
    <div className="flex items-center justify-between py-[20px] sm:py-[30px]">
      <Link to="/">
        <img src={assets.logo} alt="" className="w-[120px] sm:w-[150px]" />
      </Link>
      <ul className="hidden md:flex items-center gap-[20px] lg:gap-[30px] text-[#49557e] text-[16px] lg:text-[18px]">
        <Link
          to="/"
          onClick={() => setMenu("home")}
          className={menu === "home" ? activeClass : defaultClass}
        >
          Home
        </Link>
        <a
          href="#explore-menu"
          onClick={() => setMenu("menu")}
          className={menu === "menu" ? activeClass : defaultClass}
        >
          Menu
        </a>
        <a
          href="#app-download"
          onClick={() => setMenu("mobile-app")}
          className={menu === "mobile-app" ? activeClass : defaultClass}
        >
          Mobile-app
        </a>
        <a
          href="#footer"
          onClick={() => setMenu("contact-us")}
          className={menu === "contact-us" ? activeClass : defaultClass}
        >
          Contact-us
        </a>
      </ul>
      <div className="flex items-center gap-[20px] lg:gap-[30px]">
        <img
          src={assets.search_icon}
          alt="Search"
          className="w-[20px] sm:w-[24px]"
        />
        <div className="relative">
          <Link to="/cart">
            <img
              src={assets.bag_icon}
              alt="Cart"
              className="w-[20px] sm:w-[24px]"
            />
          </Link>
          {getTotalCartAmount() > 0 && (
            <div className="absolute top-[-8px] right-[-8px] min-w-[10px] min-h-[10px] bg-primary rounded-full"></div>
          )}
        </div>
        {!session ? (
          <button
            onClick={() => navigate("/login")}
            className="bg-transparent text-[#49557e] border border-primary text-[15px] px-[20px] py-[8px] sm:px-[30px] sm:py-[10px] rounded-[50px] cursor-pointer hover:bg-[#fff4f2] transition-colors"
          >
            sign in
          </button>
        ) : (
          <div className="navbar-profile group relative">
            <img
              src={assets.profile_icon}
              alt=""
              className="w-[24px] cursor-pointer"
            />
            <ul className="navbar-profile-dropdown absolute right-0 z-10 hidden group-hover:flex flex-col gap-2 bg-[#fff4f2] p-3 border border-primary rounded-lg shadow-lg min-w-[150px]">
              <li
                onClick={() => navigate("/myorders")}
                className="flex items-center gap-2 cursor-pointer hover:text-primary"
              >
                <img src={assets.bag_icon} alt="" className="w-[20px]" />
                <p>Orders</p>
              </li>
              <hr className="border-gray-200" />
              <li
                onClick={logout}
                className="flex items-center gap-2 cursor-pointer hover:text-primary"
              >
                <img src={assets.logout_icon} alt="" className="w-[20px]" />
                <p>Logout</p>
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default Navbar;
