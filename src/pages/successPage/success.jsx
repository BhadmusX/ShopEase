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
    const [orderInfo, setOrderInfo] = useState(null);
    const [alreadyProcessed, setAlreadyProcessed] = useState(false);
    const [retryAttempt, setRetryAttempt] = useState(0);
    const hasConfirmed = useRef(false);
    const {getCartItems} = useCart()

    useEffect(( ) => {
        if(hasConfirmed.current) return;
        hasConfirmed.current = true;

        let cancelled = false;
        let timeoutId;

        async function waitForOrder() {
            const params = new URLSearchParams({
                sort: "createdAt_desc",
                page: "1"
            });

            for(let attempt = 0; attempt < 12; attempt++){
                await new Promise((resolve) => {
                    timeoutId = window.setTimeout(resolve, 1000);
                });
                timeoutId = undefined;

                if(cancelled) return null;

                const orders = await fetchFromDb(`${API_URL}/orders/user/get?${params}`, {
                    method: "GET"
                });
                const matchingOrder = orders.find((order) => order.stripeSessionId === sessionId);
                if(matchingOrder) return matchingOrder;
            }

            return null;
        }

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
                if(cancelled) return;

                const processedResponse = data.message === "Order already processed";
                setAlreadyProcessed(processedResponse);
                let finalizedOrder = data.orderInfo || data.order || (
                    data.orderId ? {
                        orderId: data.orderId,
                        status: "pending"
                    } : null
                );

                if(!finalizedOrder){
                    setStatus("processing");
                    finalizedOrder = await waitForOrder();
                }

                if(cancelled) return;

                if(finalizedOrder){
                    setOrderInfo(finalizedOrder);
                    setStatus("success");
                    await getCartItems();
                    window.dispatchEvent(new Event("products:refresh"));
                }else{
                    setStatus("processing");
                }
            }catch(err){
                if(cancelled) return;
                console.error(err);
                setStatus(err.code === "PAYMENT_NOT_COMPLETED" ? "payment_failed" : "confirmation_error");
                await getCartItems();
                window.dispatchEvent(new Event("products:refresh"));
            }
        }

        if(sessionId){
            confirmOrder();
        }else{
            setStatus('confirmation_error');
        }
        return () => {
            cancelled = true;
            hasConfirmed.current = false;
            if(timeoutId !== undefined) window.clearTimeout(timeoutId);
        };
    }, [sessionId, getCartItems, retryAttempt]);

    
    if(status === 'loading') return <div className={`${styles.confirmOrder} customerScope`}><div className={styles.spinnerContainer}><div className={styles.spinner}></div></div>
    <p className={styles.confirmOrderText}>Confirming your order</p></div>
    if(status === "payment_failed" || status === "confirmation_error"){
        const paymentFailed = status === "payment_failed";
        return (
            <div className={`${styles.appWrapper} customerScope`}>
                <Navbar/>
                <main className={styles.main}>
                    <div className={styles.paymentError}>
                        <h1 className={`${styles.paymentErrorText} customerHeading`}>
                            {paymentFailed ? "Payment not completed" : "We couldn't confirm your order"}
                        </h1>
                        <p className={styles.paymentErrorDescription}>
                            {paymentFailed
                                ? "Your payment was not completed. You can return to your cart and try again."
                                : "Your payment may have gone through. Check My Orders before retrying to avoid paying twice."}
                        </p>
                        <div className={styles.btnContainer}>
                            {paymentFailed ? (
                                <Link to="/cart" className={styles.trackOrder}>Return to cart</Link>
                            ) : (
                                <>
                                    <Link to="/orders" className={styles.trackOrder}>Check My Orders</Link>
                                    <button
                                        type="button"
                                        className={styles.trackOrder}
                                        onClick={() => {
                                            setStatus("loading");
                                            setRetryAttempt((attempt) => attempt + 1);
                                        }}
                                    >
                                        Retry confirmation
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </main>
                <Footer/>
            </div>
        );
    }
    return (
        <div className={`${styles.appWrapper} customerScope`}>
            <Navbar/>
             <div className={styles.main}>
                <div className={styles.paymentSuccessCard}>
                    <div className={styles.iconContainer}>
                        <CheckCircle2 size={40}  color="#005236"/>
                    </div>
                     <div className={styles.text}>
                        <h1 className="customerHeading">
                            {status === "processing" ? "Payment received!" : "Payment successful!"}
                        </h1>
                        <p>
                            {status === "processing"
                                ? "Your order is being finalized and will appear in My Orders shortly."
                                : "Thank you for your purchase."}
                        </p>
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
                            <Link to={orderInfo?._id ? `/orders/${orderInfo._id}` : "/orders"} className={styles.trackOrder}><Truck size={20} color="#d8e3dd"/>Track Order</Link>
                            <Link to="/shop" className={styles.shopLink}>Continue Shopping <MoveRight size={20} color="#005236"/></Link>
                         </div>


                </div>
                </div>
             <Footer/>
        </div>
       
    )
    
}
export default SucessPage;