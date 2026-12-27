import { useEffect } from "react";
import { Link } from "react-router";
import { ArrowLeft, RotateCcw, ShoppingCart } from "lucide-react";
import { Navbar } from "../../components/navbar/navbar";
import { Footer } from "../../components/footer/footer";
import styles from "./cancelPage.module.css";
import { useCart } from "../../hooks/useCart";

const CancelPage = () => {
    const {getCartItems} = useCart();

    useEffect(() => {
        getCartItems();
    }, [getCartItems]);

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
