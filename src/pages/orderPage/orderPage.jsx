import { useEffect, useState } from 'react';
import ProductFilter from '../../admin/component/productFilter/productFilter';
import { Footer } from '../../components/footer/footer';
import { Navbar } from '../../components/navbar/navbar';
import OrderCard from '../../components/orderCard/orderCard.jsx';
import useFetchOrders from '../../hooks/useFetchOrders';
import styles from '../orderPage/orderPage.module.css';
import { EmptyOrder } from '../../components/emptyOrder/emptyOrder.jsx';

const OrderPage = () => {
    const categories = ['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    const [sort, setSort] = useState('createdAt_desc');
    const [page, setPage] = useState(1);
    const {
        setActiveCategory,
        activeCategory,
        filteredUsersOrders,
        fetchUserOrders,
        categoryCount,
        userLoading,
        userError,
    } = useFetchOrders(categories);

    useEffect(() => {
        fetchUserOrders(sort, page);
    }, [fetchUserOrders, page, sort]);

    const hasNextPage = categoryCount.all === 20;

    return (
        <div className={`${styles.appWrapper} customerScope`}>
            <Navbar />
            <div className={styles.container}>
                {userLoading ? (
                    <div className={styles.spinnerContainer} role="status">
                        <div className={styles.spinner}></div>
                        <p>Loading orders</p>
                    </div>
                ) : userError ? (
                    <div className={styles.state} role="alert">
                        <p>Orders could not load. Check your connection and try again.</p>
                        <button className={styles.retryButton} type="button" onClick={() => fetchUserOrders(sort, page)}>Retry</button>
                    </div>
                ) : categoryCount.all === 0 && page === 1 ? (
                    <EmptyOrder />
                ) : (
                    <>
                        <div className={styles.header}>
                            <div className={styles.topHeader}>
                                <h1 className="customerHeading">My Orders</h1>
                                <p>Track and review your past purchases</p>
                            </div>

                            <div className={styles.bottomHeader}>
                                <div className={styles.statusFilter}>
                                    <ProductFilter
                                        categories={categories}
                                        setActiveCategory={(category) => {
                                            setActiveCategory(category);
                                            setPage(1);
                                        }}
                                        activeCategory={activeCategory}
                                        filteredOrders={filteredUsersOrders}
                                        count={categoryCount}
                                    />
                                </div>
                                <label className={styles.sortControl}>
                                    Sort by
                                    <select value={sort} onChange={(event) => {
                                        setSort(event.target.value);
                                        setPage(1);
                                    }}>
                                        <option value="createdAt_desc">Newest first</option>
                                        <option value="createdAt_asc">Oldest first</option>
                                        <option value="highest">Highest total</option>
                                        <option value="lowest">Lowest total</option>
                                    </select>
                                </label>
                            </div>
                        </div>

                        {filteredUsersOrders.length > 0 ? (
                            <div className={styles.orderContainer}>
                                {filteredUsersOrders.map((order, index) => (
                                    <OrderCard key={order.id ?? index} order={order} />
                                ))}
                            </div>
                        ) : (
                            <div className={styles.state} role="status">
                                {categoryCount.all === 0
                                    ? 'No orders found on this page.'
                                    : 'No orders in this status.'}
                            </div>
                        )}
                        {(page > 1 || hasNextPage) && (
                            <nav className={styles.pagination} aria-label="Order pages">
                                <button
                                    type="button"
                                    onClick={() => setPage(currentPage => Math.max(1, currentPage - 1))}
                                    disabled={page === 1 || userLoading}
                                >
                                    Previous
                                </button>
                                <span aria-live="polite">Page {page}</span>
                                <button
                                    type="button"
                                    onClick={() => setPage(currentPage => currentPage + 1)}
                                    disabled={!hasNextPage || userLoading}
                                >
                                    Next
                                </button>
                            </nav>
                        )}
                    </>
                )}
            </div>
            <Footer />
        </div>
    );
};

export default OrderPage;