import { useEffect } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowLeft, RotateCcw, ShoppingCart } from "lucide-react";
import { Navbar } from "../../components/navbar/navbar";
import { Footer } from "../../components/footer/footer";
import styles from "./cancelPage.module.css";
import { useCart } from "../../hooks/useCart";
import fetchFromDb from "../../utils/fetchFromDb";

const API_URL = import.meta.env.VITE_API_URL;

const CancelPage = () => {
    const {getCartItems} = useCart();
    const [searchParams] = useSearchParams();
    const sessionId = searchParams.get("session_id");

    useEffect(() => {
        getCartItems();
        if (!sessionId) return;

        fetchFromDb(`${API_URL}/payment/cancel?session_id=${encodeURIComponent(sessionId)}`, {
            method: "POST"
        }).catch((error) => {
            console.error("Failed to cancel payment session:", error);
        });
    }, [getCartItems, sessionId]);

    return (
        <div className={`${styles.appWrapper} customerScope`}>
            <Navbar />
            <main className={styles.main}>
                <div className={styles.card}>
                    <div className={styles.iconContainer}>
                        <RotateCcw size={34} />
                    </div>
                    <div className={styles.text}>
                        <h1 className="customerHeading">Checkout cancelled</h1>
                        <p>Your payment was cancelled. The items in your cart are still saved.</p>
                    </div>
                    <div className={styles.actions}>
                        <Link to="/cart" className={styles.primaryAction}>
                            <ShoppingCart size={20} />
                            Return to cart
                        </Link>
                        <Link to="/shop" className={styles.secondaryAction}>
                            <ArrowLeft size={20} />
                            Continue shopping
                        </Link>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default CancelPage;
