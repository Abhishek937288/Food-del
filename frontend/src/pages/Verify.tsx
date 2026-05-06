import React, { useContext, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { StoreContext } from '../context/StoreContext';
import axios from 'axios';

const Verify = () => {

    const [searchParams] = useSearchParams();
    const success = searchParams.get("success")
    const orderId = searchParams.get("orderId")
    const { url, token } = useContext(StoreContext);
    const navigate = useNavigate();

    const verifyPayment = React.useCallback(async () => {
        try {
            const response = await axios.post(
                url + "/api/order/verify",
                { success, orderId },
                { withCredentials: true }
            );

            if (response.data.success) {
                navigate("/myorders");
            }
            else {
                navigate("/")
            }
        } catch (error) {
            console.error("Verify payment error:", error);
            navigate("/");
        }
    }, [url, success, orderId, navigate]);

    useEffect(() => {
        verifyPayment();
    }, [verifyPayment])

    return (
        <div className='verify min-h-[60vh] grid'>
            <div className="spinner w-[100px] h-[100px] place-self-center border-[5px] border-[#bdbdbd] border-t-primary rounded-full animate-spin"></div>
        </div>
    )
}

export default Verify
