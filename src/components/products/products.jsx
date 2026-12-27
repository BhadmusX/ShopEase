import styles from '../products/products.module.css';
import ProductCard from "../productCard/productCard.jsx";
import useFetchProducts from '../../hooks/useFetchproducts.jsx';
import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../../constants/productCategories.js';

const PAGE_SIZE = 20;

export default function Products() {
  const {fetchProduct, productData, productError, productLoading, productLoaded} = useFetchProducts();
  const [activeCategory, setActiveCategory] = useState("all");
  const [sort, setSort] = useState("createdAt_desc");
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const productList = Array.isArray(productData)
    ? productData
    : Array.isArray(productData?.products)
      ? productData.products
      : Array.isArray(productData?.product)
        ? productData.product
        : [];
  const categories = ["all", ...PRODUCT_CATEGORIES];

  useEffect(() => {
    fetchProduct({page, sort, category: activeCategory, search});
  }, [activeCategory, fetchProduct, page, search, sort]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timeoutId);
  }, [searchInput]);

  const clearFilters = () => {
    setActiveCategory("all");
    setSort("createdAt_desc");
    setSearchInput("");
    setSearch("");
    setPage(1);
  };
  const hasFilters = activeCategory !== "all" || sort !== "createdAt_desc" || search !== "";
  const hasNextPage = productList.length === PAGE_SIZE;

  if (productLoading && !productLoaded) {
    return (
      <div className={styles.spinnerContainer} role="status">
        <div className={styles.spinner}></div>
        <p>Loading products</p>
      </div>
    );
  }

  if (productError) {
    return (
      <div className={styles.state} role="alert">
        <p>Products could not load. Check your connection and try again.</p>
        <button className={styles.clearButton} type="button" onClick={() => fetchProduct({page, sort, category: activeCategory, search})}>Retry</button>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.textContainer}>
        <h1 className={`${styles.text} customerHeading`}>All Products</h1>
        <p className={styles.p}>Discover our latest collection curated just for you.</p>
      </div>
      <div className={styles.controls}>
        <label className={styles.searchControl}>
          Search products
          <span className={styles.searchInputWrapper}>
            <Search size={18} aria-hidden="true" />
            <input
              className={styles.searchInput}
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by product name"
            />
          </span>
        </label>
        <label>
          Category
          <select value={activeCategory} onChange={(event) => {
            setActiveCategory(event.target.value);
            setPage(1);
          }}>
            {categories.map(category => (
              <option key={category} value={category}>{category === "all" ? "All" : category}</option>
            ))}
          </select>
        </label>
        <label>
          Sort by
          <select value={sort} onChange={(event) => {
            setSort(event.target.value);
            setPage(1);
          }}>
            <option value="createdAt_desc">Newest first</option>
            <option value="createdAt_asc">Oldest first</option>
            <option value="A-Z_asc">Name: A to Z</option>
            <option value="A-Z_desc">Name: Z to A</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </label>
        {hasFilters && (
          <button className={styles.clearButton} type="button" onClick={clearFilters}>Clear filters</button>
        )}
      </div>
      <div className={styles.products}>
        {productLoading ? (
          <p className={styles.state} role="status">Loading products</p>
        ) : productList.length > 0
          ? productList.map((prod) => (
            <ProductCard key={prod.id ?? prod._id} product={prod} />
          ))
          : <p className={styles.state}>
            {hasFilters ? "No products found. Clear filters to see all products." : "No products found."}
          </p>}
      </div>
      {(productList.length > 0 || page > 1) && (
        <nav className={styles.pagination} aria-label="Product pages">
          <button
            type="button"
            onClick={() => setPage(currentPage => Math.max(1, currentPage - 1))}
            disabled={page === 1 || productLoading}
          >
            Previous
          </button>
          <span aria-live="polite">Page {page}</span>
          <button
            type="button"
            onClick={() => setPage(currentPage => currentPage + 1)}
            disabled={!hasNextPage || productLoading}
          >
            Next
          </button>
        </nav>
      )}
    </div>
  );
}
