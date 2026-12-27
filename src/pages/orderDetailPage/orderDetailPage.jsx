import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { Navbar } from '../../components/navbar/navbar';
import { Footer } from '../../components/footer/footer';
import fetchFromDb from '../../utils/fetchFromDb';
import formatCurrency from '../../utils/formatCurrency';
import styles from './orderDetailPage.module.css';

const API_URL = import.meta.env.VITE_API_URL;

const OrderDetailPage = () => {
    const {id} = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                setLoading(true);
                setError("");
                const response = await fetchFromDb(`${API_URL}/orders/user/${id}`, {method: "GET"});
                setOrder(response);
            } catch (err) {
                setError(err.code === "NETWORK_ERROR"
                    ? "You are offline. Check your connection and try again."
                    : "This order could not be found.");
            } finally {
                setLoading(false);
            }
        };

        fetchOrder();
    }, [id]);

    const formattedOrderDate = order?.createdAt
        ? new Date(order.createdAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        })
        : "";

    return (
        <div className={`${styles.appWrapper} customerScope`}>
            <Navbar />
            <main className={styles.container}>
                <Link className={styles.backLink} to="/orders">
                    <ArrowLeft size={18} />
                    Back to orders
                </Link>

                {loading ? (
                    <div className={styles.state} role="status">
                        <div className={styles.spinner}></div>
                        <p>Loading order</p>
                    </div>
                ) : error ? (
                    <div className={styles.state} role="alert">
                        <p>{error}</p>
                        <Link className={styles.backButton} to="/orders">Back to orders</Link>
                    </div>
                ) : (
                    <div className={styles.content}>
                        <header className={styles.header}>
                            <div>
                                <p className={styles.label}>Order</p>
                                <h1>{order.orderId}</h1>
                                <p className={styles.date}>Placed on {formattedOrderDate}</p>
                            </div>
                            <div className={`${styles.status} ${styles[order.status]}`}>
                                <span></span>
                                {order.status}
                            </div>
                        </header>

                        <div className={styles.layout}>
                            <section className={styles.card} aria-labelledby="order-items-heading">
                                <h2 id="order-items-heading">Items</h2>
                                <div className={styles.items}>
                                    {order.products.map((item, index) => (
                                        <article className={styles.item} key={item.productId || index}>
                                            <img
                                                src={item.imageUrl || '/placeholder.png'}
                                                alt={item.title}
                                            />
                                            <div className={styles.itemInfo}>
                                                <h3>{item.title}</h3>
                                                <p>Quantity: {item.qty}</p>
                                            </div>
                                            <p className={styles.itemPrice}>
                                                {formatCurrency(item.price * item.qty)}
                                            </p>
                                        </article>
                                    ))}
                                </div>
                            </section>

                            <aside className={styles.summary}>
                                <h2>Order summary</h2>
                                <div className={styles.summaryRow}>
                                    <span>Items ({order.products.reduce((total, item) => total + item.qty, 0)})</span>
                                    <span>{formatCurrency(order.totalAmount)}</span>
                                </div>
                                <div className={styles.summaryRow}>
                                    <span>Shipping</span>
                                    <span>Free</span>
                                </div>
                                <div className={`${styles.summaryRow} ${styles.totalRow}`}>
                                    <span>Total</span>
                                    <strong>{formatCurrency(order.totalAmount)}</strong>
                                </div>
                            </aside>
                        </div>
                    </div>
                )}
            </main>
            <Footer />
        </div>
    );
};

export default OrderDetailPage;
