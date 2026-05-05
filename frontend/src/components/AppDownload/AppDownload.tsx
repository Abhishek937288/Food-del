import React from 'react';
import { assets } from '../../assets/assets';

const AppDownload: React.FC = () => {
  return (
    <div className='flex flex-col items-center justify-center m-auto mt-[100px] text-[max(3vw,20px)] font-medium text-center scroll-mt-[100px]' id='app-download'>
        <p>For better experience Download <br />Tomato App</p>
        <div className="flex justify-center gap-[2vw] sm:gap-[20px] mt-[40px]">
            <img className='w-[30vw] max-w-[180px] cursor-pointer hover:scale-105 transition-transform duration-300' src={assets.play_store} alt="Play Store" />
            <img className='w-[30vw] max-w-[180px] cursor-pointer hover:scale-105 transition-transform duration-300' src={assets.app_store} alt="App Store" />
        </div>
    </div>
  )
}

export default AppDownload;
