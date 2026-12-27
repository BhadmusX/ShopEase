import { Link } from "react-router";
import styles from '../errorPage/errorPage.module.css';
export function ErrorPage(){
    return(
    <div className={`${styles.container} customerScope`}>
        <p className={styles.status}>404</p>
        <h1 className={`${styles.header} customerHeading`}>Looks like you're lost.</h1>
        <Link to="/" className={styles.link}>Head back home</Link>
    </div>
    )
}