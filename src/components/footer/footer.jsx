import styles from '../footer/footer.module.css'
export function Footer() {
    return(
        <div className={styles.container}>
            <p className={styles.appname}>ShopEase</p>
            <div className={styles.footerInfo}>
                <p>Privacy Policy</p>
                <p>Terms of service</p>
                <p>Shipping Info</p>
                <p>Contact Us</p>
            </div>

            <p className={styles.footerInfo2}>&copy; 2026 ShopEase. All rights reserved.</p>
        </div>   
    )
}