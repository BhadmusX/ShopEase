import { Navbar } from "../../components/navbar/navbar"
import { Footer } from "../../components/footer/footer"
import { useCart } from "../../hooks/useCart.js"
import { EmptyCart } from "../../components/emptyCart/emptyCart";
import { Cart } from "../../components/cart/cart";
import styles from '../cartPage/cartPage.module.css'
export function CartPage(){
    const {cartItems} = useCart();
    return(
          <div className={`${styles.appWrapper} customerScope`}>
            <Navbar/>
            <main className={styles.main}>
                 {cartItems.length === 0 ? <EmptyCart/> :  <div className={styles.container}>
                             <h1 className={`${styles.text} customerHeading`}>Your Shopping Cart</h1>
                             <Cart/>
                             </div>
    }
            </main>
            <Footer/>
        </div>
    )
}