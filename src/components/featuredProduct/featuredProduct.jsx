import { useEffect, useState } from 'react';
import styles from '../featuredProduct/featuredProduct.module.css';
import useFetchProducts from '../../hooks/useFetchproducts';
import ProductCard from '../productCard/productCard';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
const FeaturedProduct = () => {
    const {featuredProduct, featuredProductLoading, featuredProductError, getFeaturedProducts} = useFetchProducts();
    useEffect(()=> {
        getFeaturedProducts();
    }, [getFeaturedProducts]);

    return(
        <div className={styles.featuredProduct}>
            <div className={styles.featuredProductText}>
                <p>CURATED NEW ARRIVALS</p>
                <h1 className="customerHeading">Featured Products</h1>
                
                <Link to='/shop' className={styles.featuredCTA}><p>View All Products </p><ArrowRight size={20}/></Link>
            </div>
            {featuredProductLoading ? (
                <div className={styles.state} role="status">
                    <div className={styles.spinner}></div>
                    <p>Loading featured products</p>
                </div>
            ) : featuredProductError ? (
                <div className={styles.state} role="alert">
                    <p>Featured products could not load. Check your connection and try again.</p>
                    <button className={styles.retryButton} type="button" onClick={getFeaturedProducts}>Retry</button>
                </div>
            ) : (
                <div className={styles.featuredProductCard}>
                    {(Array.isArray(featuredProduct) ? featuredProduct : []).map(p => (
                        <ProductCard key={p.id ?? p._id} product={p}/>
                    ))}
                </div>
            )}
        </div>
    )

}
export default FeaturedProduct;