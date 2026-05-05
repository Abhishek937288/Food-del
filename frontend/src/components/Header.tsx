import React from 'react';
import { assets } from '../assets/assets';

const Header = () => {
  return (
    <div 
      className='relative h-[40vw] min-h-[300px] my-[30px] mx-auto bg-no-repeat bg-cover bg-center rounded-[20px] sm:rounded-[30px] overflow-hidden' 
      style={{ backgroundImage: `url(${assets.header_img})` }}
    >
       <div className="absolute flex flex-col items-start gap-[3vw] sm:gap-[1.5vw] max-w-[70%] sm:max-w-[50%] md:max-w-[45%] bottom-[10%] left-[6vw] animate-fadeIn">
        <h2 className='font-semibold text-white text-[max(5vw,26px)] leading-tight drop-shadow-lg'>Order your favorite food here</h2>
        <p className='text-white text-[12px] sm:text-[14px] md:text-[1vw] leading-relaxed hidden sm:block drop-shadow-md'>
          Choose from a diverse menu featuring a delectable array of dishes crafted with the finest ingredients and expertise. Our mission is to satisfy your craving and elevate your dining experience, one delicious meal at a time.
        </p>
        <button className='border-none text-[#747474] font-medium py-[2vw] px-[4vw] sm:py-[10px] sm:px-[20px] bg-white text-[max(2vw,13px)] rounded-[50px] cursor-pointer hover:bg-[#f1f1f1] transition-all active:scale-95 shadow-md'>
          View Menu
        </button>
       </div>
    </div>
  )
}

export default Header;
