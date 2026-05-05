import React from "react";
import { assets } from "../assets/assets";

const Footer = () => {
  return (
    <div className="text-[#d9d9d9] bg-[#323232] flex flex-col items-center gap-[20px] py-[20px] px-[4vw] sm:px-[8vw] pt-[80px] mt-[100px]" id="footer">
      <div className="w-full grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr] gap-[40px] md:gap-[80px]">
        <div className="flex flex-col items-start gap-[20px]">
          <img src={assets.logo} alt="" className="w-[150px]" />
          <p className="text-sm leading-relaxed text-[#d9d9d9]">
            Lorem ipsum dolor sit, amet consectetur adipisicing elit. Dolorem
            tempora, nobis velit sit corrupti modi soluta eveniet, incidunt
            assumenda ipsum saepe voluptatibus iusto esse possimus quaerat
            veritatis voluptas ducimus fugit?
          </p>
          <div className="flex gap-[15px]">
            <img src={assets.facebook_icon} alt="" className="w-[40px] cursor-pointer" />
            <img src={assets.twitter_icon} alt="" className="w-[40px] cursor-pointer" />
            <img src={assets.linkedin_icon} alt="" className="w-[40px] cursor-pointer" />
          </div>
        </div>
        <div className="flex flex-col items-start gap-[20px]">
          <h2 className="text-white font-bold text-xl tracking-wider">COMPANY</h2>
          <ul className="flex flex-col gap-[10px] cursor-pointer">
            <li className="hover:text-white transition-colors">Home</li>
            <li className="hover:text-white transition-colors">About Us</li>
            <li className="hover:text-white transition-colors">Delivery</li>
            <li className="hover:text-white transition-colors">Privacy policy</li>
          </ul>
        </div>
        <div className="flex flex-col items-start gap-[20px]">
          <h2 className="text-white font-bold text-xl tracking-wider">GET IN TOUCH</h2>
          <ul className="flex flex-col gap-[10px]">
            <li>+91524854863</li>
            <li>dummy@gmail.com</li>
          </ul>
        </div>
      </div>
      <hr className="w-full h-[1px] my-[20px] bg-[#808080] border-none" />
      <p className="text-center text-sm md:text-base">
        Copyright 2024 Tomato.com - All rights reserved
      </p>
    </div>
  );
};

export default Footer;
