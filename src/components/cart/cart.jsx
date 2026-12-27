import { useState } from "react";
import { useCart } from "../../hooks/useCart.js"
import { Trash, Plus, Minus } from "lucide-react";
import styles from '../cart/cart.module.css'
import { Link } from "react-router";

export function Cart(){
    const {cartItems, removeCartItem, checkOut, updateCartQuantity} = useCart();
    const [checkoutError, setCheckoutError] = useState("");


    const subtotal = (item) => {
        const result = item.price * item.qty;
        return result.toFixed(2)
    }

    const removeCartitem = (cartId) => {
        removeCartItem(cartId);
    }

    const checkOutItems = async () => {
        setCheckoutError("");
        try {
            await checkOut();
        } catch(err) {
            if(err.code === "INSUFFICIENT_STOCK"){
                setCheckoutError("Not enough stock. Update the quantity and try again.");
            }else if(err.code === "NETWORK_ERROR"){
                setCheckoutError("You're offline. Check your connection and try again.");
            }else{
                setCheckoutError("Payment failed. Try again.");
            }
        }
    }

    const total = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);


    const decreaseqty = (qty, id) => {
        updateCartQuantity(qty, id);
    }

    const increaseqty = (qty, id) => {
        console.log(id);
        updateCartQuantity(qty, id);
    }




    return (
            <div className={styles.cartContainer}>
                <div className={styles.cartItems}>
            {
                cartItems.map((item) => {
                    const stock = item.stock ?? item.productId?.stock;
                    const hasStockLimit = Number.isFinite(Number(stock));
                    const availableStock = hasStockLimit ? Number(stock) : Number.MAX_SAFE_INTEGER;
                    return <div className={styles.itemContainer} key={item._id}>
                            <div className={styles.productDetails}>
                                <img className={styles.productImage} src={item.imageUrl || item.image} alt={item.title} />
                                <div className={styles.productInfo}>
                                    <p className={styles.title}>{item.title}</p>
                                    {hasStockLimit && (
                                        <p className={styles.stockText}>
                                            {availableStock === 0 ? "Sold out" : `${availableStock} in stock`}
                                        </p>
                                    )}

                                    <div className={styles.btnContainer}>

                                        <button 
                                        className={styles.btn} 
                                        type="button" 
                                        onClick={() => decreaseqty(item.qty - 1, item._id)} disabled={availableStock === 0}><Minus size={16}/>
                                        </button>

                                        <input 
                                        className={styles.input} 
                                        type="number" 
                                        value={item.qty} 
                                        min={1}
                                        max={availableStock}
                                        disabled={availableStock === 0}
                                        onChange={(e) => updateCartQuantity(Math.min(availableStock, Math.max(1, Number(e.target.value) || 1)), item._id)}/>

                                        <button 
                                        className={styles.btn} 
                                        type="button" 
                                        onClick={() => increaseqty(item.qty + 1, item._id)} disabled={item.qty >= availableStock}><Plus size={16}/>
                                        </button>

                                    </div>

                                </div>
                            </div>

                            <div className={styles.productActions}>
                                <p className={styles.price}>${item.price}</p>
                                <div className={styles.subtotal}><p>Subtotal:</p>${subtotal(item)}</div>
                                <button 
                                className={styles.removeBtn} 
                                onClick={() => removeCartitem(item._id)}>
                                    <Trash size={16}/>Remove
                                </button>
                            </div>
                    </div>
                })
            }
            </div>

            <div className={styles.checkoutCard}>
                <h1 className={`${styles.orderSummary} customerHeading`}>Order Summary</h1>

                <div className={styles.subtotalTextContainer}>
                    <p>subtotal ({cartItems.length} items)</p> 
                    <p>${total.toFixed(2)}</p>
                </div>

                <div className={styles.shipping }>
                    <p>Shipping</p> 
                    <p>Calculated at checkout</p>
                </div>

                <div className={styles.tax}>
                    <p>Tax</p> 
                    <p>calculated at checkout</p>
                </div>

                <div className={styles.total}>
                    <h1 className={`${styles.totalText} customerHeading`}>
                        Total
                    </h1> 

                    <p className={styles.totalPrice}>
                        ${total.toFixed(2)}
                    </p>
                </div>

                <div className={styles.checkoutBtnContainer}>
                    {checkoutError && <p className={styles.checkoutError} role="alert">{checkoutError}</p>}
                    <button 
                    className={styles.checkoutBtn} 
                    onClick={checkOutItems}
                    type="button"
                    disabled={
                        cartItems.length === 0 ||
                        cartItems.some(item => {
                            const stock = item.stock ?? item.productId?.stock;
                            return Number.isFinite(Number(stock)) && Number(stock) <= 0;
                        })
                    }>{checkoutError ? "Try again" : "Proceed to Checkout"}</button>

                    <Link to="/shop" className={styles.continueShopping}>Continue Shopping</Link>
                </div>

            </div>
        </div>
    )
}