import { useEffect } from "react";
import ProductCard from "../../component/productCard/adminProductCard";
import useFetchproduct from "../../../hooks/useFetchProduct";
import styles from '../productsPage/productsPage.module.css'
import { Link } from "react-router";
import { Plus } from "lucide-react";
import ProductFilter from "../../component/productFilter/productFilter";
import { PRODUCT_CATEGORIES } from "../../../constants/productCategories.js";

const ProductsPage = () => {
    const categories = ["all", ...PRODUCT_CATEGORIES];
const {
    fetchproduct,
    loading,
    products,
    removeproduct,
    toggleFeaturedProduct,
    setActiveCategory,
    activeCategory,
    sort,
    setSort,
    page,
    setPage,
    hasNextPage
} = useFetchproduct();

    useEffect(() => {
        fetchproduct();
    }, [fetchproduct]);

    return(
        <>
            <div>
                <div className={styles.productHeader}>

                    <div className={styles.topHeader}>
                         <div className={styles.headerInfo}>
                        <h1>Products</h1>
                        <p>{products.length} products on page {page}</p>
                    </div>

                    <div className={styles.headerBtnContainer}>
                        <Link className={styles.headerBtn} to='/admin/products/create'><Plus size={20} />Add Product</Link>
                    </div>
                    </div>

                    <ProductFilter setActiveCategory={setActiveCategory} activeCategory={activeCategory} categories={categories}/>
                    <div className={styles.productControls}>
                        <label htmlFor="product-sort">Sort by</label>
                        <select
                            id="product-sort"
                            value={sort}
                            onChange={(event) => {
                                setSort(event.target.value);
                                setPage(1);
                            }}
                        >
                            <option value="createdAt_desc">Newest first</option>
                            <option value="createdAt_asc">Oldest first</option>
                            <option value="A-Z_desc">Name: Z to A</option>
                            <option value="A-Z_asc">Name: A to Z</option>
                            <option value="price_asc">Price: Low to High</option>
                            <option value="price_desc">Price: High to Low</option>
                        </select>
                    </div>
                </div>
                { loading ? <div className={styles.spinnerContainer}><div className={styles.spinner}></div></div> : products.length > 0 ? products.map(prod => {
                    return <ProductCard key={prod.id} product={prod} removeproduct={removeproduct} toggleFeaturedProduct={toggleFeaturedProduct}/>;
                }) : <p className={styles.emptyState}>No products found for this category.</p>}
                <div className={styles.pagination}>
                    <button
                        type="button"
                        onClick={() => setPage(currentPage => Math.max(1, currentPage - 1))}
                        disabled={loading || page === 1}
                    >
                        Previous
                    </button>
                    <span>Page {page}</span>
                    <button
                        type="button"
                        onClick={() => setPage(currentPage => currentPage + 1)}
                        disabled={loading || !hasNextPage}
                    >
                        Next
                    </button>
                </div>
            </div>
        </>
    )
}

export default ProductsPage;