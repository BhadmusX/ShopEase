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
    const hasConfrimed = useRef(false);
    const {clearCart, getCartItems} = useCart()

    useEffect(( ) => {
        if(hasConfrimed.current) return;
        hasConfrimed.current = true
        async function confirmOrder() {
            try{
                await fetchFromDb(`${API_URL}/payment/success`, {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({sessionId})
                });
                setStatus('success');
                await clearCart();
                await getCartItems();
                window.dispatchEvent(new Event("products:refresh"));
            }catch(err){
                console.log(err);
                setStatus('error');
                await getCartItems();
                window.dispatchEvent(new Event("products:refresh"));
            }
        }

        if(sessionId){
            confirmOrder();
        }
    }, [sessionId]);
    if(status === 'loading') return <div className={styles.confirmOrder}><div className={styles.spinnerContainer}><div className={styles.spinner}></div></div>
    <p className={styles.confirmOrderText}>Confirming your order</p></div>
    if(status === "error") return <div className={styles.paymentError}><p className={styles.paymentErrorText}>Something went wrong confirming your payment.</p></div>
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