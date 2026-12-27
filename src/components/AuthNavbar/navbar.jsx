import { Link } from "react-router"
import styles from '../AuthNavbar/navbar.module.css';
import { MoveRightIcon } from "lucide-react";
export default function AuthNavbar({backTo, backToLabel, backToIcon}){
    return(
        <div className={styles.navContainer}>
            <p className={styles.appname}>ShopEase</p>
            <Link to={backTo} className={styles.navLink}>{backToLabel} <MoveRightIcon/></Link>
        </div>
    )
}