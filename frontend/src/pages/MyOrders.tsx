import React, { useContext, useEffect, useState } from 'react'
import { StoreContext } from '../context/StoreContext';
import axios from 'axios';
import { assets } from '../assets/assets';

const MyOrders = () => {

    const { url, token } = useContext(StoreContext);
    const [data, setData] = useState([]);

    const fetchOrders = React.useCallback(async () => {
        try {
            const response = await axios.post(url + "/api/order/userorders", {}, { withCredentials: true });
            setData(response.data.data);
        } catch (error) {
            console.error("Error fetching orders:", error);
        }
    }, [url]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders])

    return (
        <div className='my-orders my-[50px] mx-0'>
            <h2 className='text-[24px] font-bold mb-[20px]'>My Orders</h2>
            <div className="container flex flex-col gap-[20px] mt-[30px]">
                {data.map((order: any, index) => {
                    return (
                        <div key={index} className='my-orders-order grid grid-cols-[0.5fr_2fr_1fr_1fr_2fr_1fr] items-center gap-[30px] text-[14px] p-[10px_20px] text-[#454545] border border-primary rounded-lg'>
                            <img src={assets.parcel_icon} alt="" className='w-[50px]' />
                            <p>{order.items.map((item: any, index: number) => {
                                if (index === order.items.length - 1) {
                                    return item.name + " x " + item.quantity
                                }
                                else {
                                    return item.name + " x " + item.quantity + ", "
                                }
                            })}</p>
                            <p>${order.amount}.00</p>
                            <p>Items: {order.items.length}</p>
                            <p><span className='text-primary'>&#x25cf;</span> <b className='font-medium text-[#454545]'>{order.status}</b></p>
                            <button onClick={fetchOrders} className='border-none p-[12px_0px] rounded-[4px] bg-[#ffe1e1] cursor-pointer text-[#454545] hover:bg-[#ffcfcf] transition-colors'>Track Order</button>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default MyOrders
