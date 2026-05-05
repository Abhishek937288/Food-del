import React from 'react';
import { MenuItem } from '../types/catalogTypes';

const ExploreMenu = ({ category, setCategory, menuList }: { category: string, setCategory: React.Dispatch<React.SetStateAction<string>>, menuList: MenuItem[] }) => {
  return (
    <div className='flex flex-col gap-5 sm:gap-7 my-10' id='explore-menu'>
        <h1 className='text-[#262626] font-bold text-2xl sm:text-3xl tracking-tight'>Explore our menu</h1>
        <p className='max-w-[100%] md:max-w-[60%] text-[#808080] text-sm sm:text-base leading-relaxed'>
          Choose from a diverse menu featuring a delectable array of dishes. Our mission is to satisfy your craving and elevate your dining experience, one delicious meal at a time.
        </p>
        <div className='flex justify-between items-center gap-6 sm:gap-8 text-center my-4 overflow-x-auto custom-scrollbar pb-4'>
            {
                menuList.map((item, index) => {
                    return(
                        <div className="flex flex-col items-center justify-center cursor-pointer flex-shrink-0 group" key={index} onClick={() => {
                            setCategory((prev) => prev === item.menu_name ? "All" : item.menu_name)
                        }}>
                         <div className={`p-[3px] rounded-full transition-all duration-300 ${category === item.menu_name ? "bg-gradient-to-tr from-primary to-accent shadow-md scale-105" : "bg-transparent group-hover:scale-105"}`}>
                           <img 
                              className="w-[18vw] sm:w-[75px] md:w-[85px] min-w-[60px] cursor-pointer rounded-full bg-white object-cover shadow-sm border-2 border-white" 
                              src={item.menu_image} 
                              alt={item.menu_name} 
                           />
                         </div>
                         <p className={`mt-3 text-sm sm:text-[15px] font-medium transition-colors ${category === item.menu_name ? "text-primary" : "text-[#747474] group-hover:text-gray-900"}`}>{item.menu_name_display || item.menu_name}</p>
                        </div>
                    )
                })
            }
        </div>
        <hr className='my-3 h-[1px] bg-gray-200 border-none' />
    </div>
  )
}

export default ExploreMenu;
