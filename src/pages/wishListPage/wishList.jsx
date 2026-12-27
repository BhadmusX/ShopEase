import { Footer } from "../../components/footer/footer"
import { Navbar } from "../../components/navbar/navbar"
import WishItems from '../../components/wishItems/wishItems.jsx'
import styles from '../wishListPage/wishList.module.css';
import { EmptyWish } from "../../components/emptyWishList/emptyWishList.jsx";
import useWish from "../../hooks/useWish.jsx";
export default function WishList(){
    const {wishData, wishLoading, wishError} = useWish();
    return(

        <div className={`${styles.appWrapper} customerScope`}>
            <div><Navbar/></div>
            <div className={styles.main}>
                {wishLoading || wishError ? null : wishData.length === 0 ? <EmptyWish/> :
                 <div className={styles.container}>
                     <div className={styles.textContainer}>
                <h1 className={`${styles.headerText} customerHeading`}>Your WishList</h1>
                <p className={styles.paraText}>Items you've saved for later.</p>
            </div>
                <WishItems/> 
                </div>
                }
            </div>

            <div><Footer/></div>
        </div>
    )
}