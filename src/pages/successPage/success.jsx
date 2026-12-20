import { useSearchParams } from "react-router";
import { useEffect, useRef, useState } from "react";
import fetchFromDb from "../../utils/fetchFromDb";
import { Navbar } from "../../components/navbar/navbar";
import {Footer} from'../../components/footer/footer';
import styles from '../successPage/success.module.css'
import { useCart } from "../../hooks/useCart";
import { Truck, MoveRight, CheckCircle2,  } from "lucide-react";
import { Link } from "react-router";

const API_URL = import.meta.env.VITE_API_URL;
const SucessPage = () => {
    const [searchParams] = useSearchParams();
    const sessionId = searchParams.get('session_id');
    const [status, setStatus] = useState('loading');
    const [errorCode, setErrorCode] = useState(null);
    const [orderInfo, setOrderInfo] = useState(null);
    const [alreadyProcessed, setAlreadyProcessed] = useState(false);
    const hasConfrimed = useRef(false);
    const {clearCart, getCartItems} = useCart()

    useEffect(( ) => {
        if(hasConfrimed.current) return;
        hasConfrimed.current = true
        async function confirmOrder() {
            try{
                if(!sessionId){
                    throw new Error("Missing checkout session");
                }
                const data = await fetchFromDb(`${API_URL}/payment/success`, {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({sessionId})
                });
                const processedResponse = data.message === "Order already processed";
                setAlreadyProcessed(processedResponse);
                setOrderInfo(data.orderInfo || (
                    data.orderId ? {
                        orderId: data.orderId,
                        status: "pending"
                    } : null
                ));
                setStatus('success');
                if(!processedResponse){
                    await clearCart();
                }
                await getCartItems();
                window.dispatchEvent(new Event("products:refresh"));
            }catch(err){
                console.log(err);
                setErrorCode(err.code || "CONFIRMATION_FAILED");
                setStatus('error');
                await getCartItems();
                window.dispatchEvent(new Event("products:refresh"));
            }
        }

        if(sessionId){
            confirmOrder();
        }else{
            setErrorCode("MISSING_SESSION");
            setStatus('error');
        }
    }, [sessionId, clearCart, getCartItems]);
    if(status === 'loading') return <div className={styles.confirmOrder}><div className={styles.spinnerContainer}><div className={styles.spinner}></div></div>
    <p className={styles.confirmOrderText}>Confirming your order</p></div>
    if(status === "error"){
        const isPaymentIncomplete = errorCode === "PAYMENT_NOT_COMPLETED";
        return (
            <div className={styles.appWrapper}>
                <Navbar/>
                <main className={styles.main}>
                    <div className={styles.paymentError}>
                        <h1 className={styles.paymentErrorText}>
                            {isPaymentIncomplete ? "Payment not completed" : "Something went wrong confirming your payment"}
                        </h1>
                        <p className={styles.paymentErrorDescription}>
                            {isPaymentIncomplete
                                ? "No order was created because this payment has not completed."
                                : "Please return to your cart and try checkout again."}
                        </p>
                        <div className={styles.btnContainer}>
                            <Link to="/cart" className={styles.trackOrder}>Return to cart</Link>
                            <Link to="/shop" className={styles.shopLink}>Continue shopping <MoveRight size={20}/></Link>
                        </div>
                    </div>
                </main>
                <Footer/>
            </div>
        );
    }
    return (
        <div className={styles.appWrapper}>
            <Navbar/>
             <div className={styles.main}>
                <div className={styles.paymentSuccessCard}>
                    <div className={styles.iconContainer}>
                        <CheckCircle2 size={40}  color="#005236"/>
                    </div>
                     <div className={styles.text}>
                        <h1>payment Successful!</h1> 
                        <p>Thank you for your purchase.</p>
                    </div>
                    {orderInfo && (
                        <div className={styles.orderSummary}>
                            <p>
                                Order <strong>{orderInfo.orderId || orderInfo._id}</strong>
                            </p>
                            <p>
                                Status <strong className={styles[orderInfo.status]}>{orderInfo.status || "pending"}</strong>
                            </p>
                            {alreadyProcessed && <p className={styles.alreadyProcessed}>This order was already processed.</p>}
                        </div>
                    )}

                        <div className={styles.btnContainer}>
                            <Link to="/orders" className={styles.trackOrder}><Truck size={20} color="#d8e3dd"/>Track Order</Link>
                            <Link to="/shop" className={styles.shopLink}>Continue Shopping <MoveRight size={20} color="#005236"/></Link>
                         </div>


                </div>
                </div>
             <Footer/>
        </div>
       
    )
    
}
export default SucessPage;