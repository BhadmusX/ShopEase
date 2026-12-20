// components/ProductCard.jsx
import styles from '../productCard/productCard.module.css'
import {useState } from "react";
import { Plus, Minus, ShoppingCart, Heart} from "lucide-react";
import toast from 'react-hot-toast';
import { useCart } from '../../hooks/useCart.js';
import useWish from '../../hooks/useWish.jsx';

export default function ProductCard({ product }) {
    const [qty, setQty] = useState(1);
    const {addtocart, loadingProductId, carterror} = useCart();
    const {addToWish, removeFromWish, wishListIds, setWishListIds} = useWish();
    const productId = product._id || product.id;
    const stockValue = product.stock;
    const stock = Number(stockValue);
    const hasStockLimit =
        stockValue !== undefined &&
        stockValue !== null &&
        Number.isFinite(stock);
    const isOutOfStock = hasStockLimit && stock <= 0;
    const maxQty = hasStockLimit ? stock : Number.MAX_SAFE_INTEGER;

    const isWishListed = wishListIds.has(productId);

    const increment = () => setQty((prev) => Math.min(maxQty, prev + 1));
    const decrement = () => setQty((prev) => Math.max(1, prev - 1));

    const handleAddToCart = async () => {
        try{
        const added = await addtocart(product, qty );
        if (added) {
            toast.success('Item Added');
        }
        }catch(err){
            toast.error(err.message || carterror);
        } 
    };

    const handleAddToWish = async () => {
        console.log(product);
        try{
            if(isWishListed){
                await removeFromWish(productId);
                 setWishListIds(prev => {
                const next = new Set(prev);
                next.delete(productId);
                return next;
            });
                toast.success('Item Removed');
            }else{
            const added = await addToWish(product);
            setWishListIds(prev => new Set(prev).add(productId));
            if(added){
            toast.success('Item Added');
            }
            }
        }
        catch(err){
            toast.error(err.message);
        }
    }

    return (
        <div className={styles.productContainer} key={product.id}>
            <div className={styles.imgContainer}>
                <img className={styles.img} src={ product.imageUrl || product.image} alt={product.title} />
            </div>
            <div className={styles.infoContainer}>
                <div className={styles.info}> 
                     <p className={styles.text}>{product.title}</p>
                <p className={styles.price}>${product.price}</p>
                     <p className={`${styles.stock} ${isOutOfStock ? styles.outOfStock : ""}`}>
                         {isOutOfStock ? "Out of stock" : hasStockLimit ? `${stock} in stock` : "In stock"}
                     </p>
                <div className={styles.btnContainer}>
                         <button className={styles.btn} type="button" onClick={decrement} disabled={isOutOfStock}><Minus size={20}/></button>
                         <input className={styles.input} type="number" value={qty} min={1} max={maxQty} disabled={isOutOfStock} onChange={(e) => setQty(Math.min(maxQty, Math.max(1, Number(e.target.value) || 1)))}/>
                         <button className={styles.btn} type="button" onClick={increment} disabled={isOutOfStock || qty >= maxQty}><Plus size={20}/></button>
                </div>
                <div className={styles.addbtnContainer}>
                         <button className={styles.addbtn} onClick={handleAddToCart} disabled={isOutOfStock || loadingProductId === productId}><ShoppingCart size={20}/>{loadingProductId === productId ? "Adding" : isOutOfStock ? "Out of stock" : "Add"}</button> 
                    <div className={styles.wishIconContainer}><Heart className={isWishListed? styles.filledHeart : styles.heart} size={30} onClick={handleAddToWish}/> </div>
                </div>
                </div>
            </div>
        </div>
    );
}